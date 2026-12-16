import { Router, type Request } from 'express'
import { sendContactEmail } from '../lib/email.js'
import { readOptionalString } from '../lib/parse.js'

export const contactRouter = Router()

const maxName = 80
const maxEmail = 160
const maxSubject = 120
const minMessage = 20
const maxMessage = 2000
const defaultSubject = 'New message from the Contact page'

const windowMs = 10 * 60 * 1000
const maxSends = 3
const sweepAt = 512

/**
 * One bucket per client address, in memory. A restart forgets the buckets,
 * which is the right trade for a mail relay: it exists to stop one visitor
 * filling the owner's inbox, not to be a permanent record of anyone.
 */
const buckets = new Map<string, number[]>()

function allowSend(address: string, now: number) {
  // Sweeping only once the map has grown past a small ceiling keeps the common
  // path O(1) and still bounds memory when a flood arrives from many addresses.
  if (buckets.size > sweepAt) {
    for (const [key, times] of buckets) {
      if (now - (times[times.length - 1] ?? 0) >= windowMs) buckets.delete(key)
    }
  }

  const recent = (buckets.get(address) ?? []).filter((time) => now - time < windowMs)
  if (recent.length >= maxSends) {
    buckets.set(address, recent)
    return false
  }

  recent.push(now)
  buckets.set(address, recent)
  return true
}

/**
 * The address Better Auth buckets its rate limits by: the proxy's first
 * forwarded hop in production, the socket's own address in development.
 */
function clientAddress(request: Request) {
  const header = request.headers['x-forwarded-for']
  const first = (Array.isArray(header) ? header[0] : header)?.split(',')[0]?.trim()
  return first || request.ip || 'unknown'
}

/**
 * Where the Contact page's mail lands. CONTACT_TO names the address outright;
 * without it the first admin holds the inbox, so a deploy that already set up
 * ADMIN_EMAILS needs no second variable.
 */
function contactRecipient() {
  const direct = process.env.CONTACT_TO?.trim()
  if (direct) return direct

  const admin = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)[0]
  if (admin) return admin

  throw new Error('Set CONTACT_TO or ADMIN_EMAILS to the address that should receive Contact page mail.')
}

function looksLikeEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

/**
 * The Contact page's message. Public on purpose: writing to the owner asks for
 * no account. The `website` field is never shown to a person, so anything in it
 * marks a script and the send is dropped without a word.
 */
contactRouter.post('/contact', async (request, response) => {
  if (typeof request.body?.website === 'string' && request.body.website.trim()) {
    response.json({ ok: true })
    return
  }

  // The optional reader separates a blank field from an over-long one, so each
  // refusal names the real problem instead of asking for a field that is there.
  const name = readOptionalString(request.body?.name, maxName)
  const email = readOptionalString(request.body?.email, maxEmail)
  const subject = readOptionalString(request.body?.subject, maxSubject)
  const message = typeof request.body?.message === 'string' ? request.body.message.trim() : ''

  if (name === null) {
    response.status(400).json({ error: `Keep your name under ${maxName} characters.` })
    return
  }
  if (!name) {
    response.status(400).json({ error: 'Tell us your name.' })
    return
  }
  if (email === null) {
    response.status(400).json({ error: `Keep the email address under ${maxEmail} characters.` })
    return
  }
  if (!email || !looksLikeEmail(email)) {
    response.status(400).json({ error: 'Enter a valid email address.' })
    return
  }
  if (subject === null) {
    response.status(400).json({ error: `Keep the subject under ${maxSubject} characters.` })
    return
  }
  if (message.length > maxMessage) {
    response.status(400).json({ error: `Keep the message under ${maxMessage} characters.` })
    return
  }
  if (message.length < minMessage) {
    response.status(400).json({ error: `Write at least ${minMessage} characters.` })
    return
  }

  // The quota counts real sends, so a visitor who mistypes a field is never
  // locked out before a single message has left.
  if (!allowSend(clientAddress(request), Date.now())) {
    response.status(429).json({ error: 'You have sent a few messages already. Try again in ten minutes.' })
    return
  }

  // Resolved outside the try: a missing recipient is the deploy's mistake, and
  // it reaches the error handler as a server fault rather than a delivery one.
  const to = contactRecipient()

  try {
    await sendContactEmail({
      to,
      name,
      email,
      subject: subject ?? defaultSubject,
      message,
    })
  } catch (error) {
    // The provider's reason is for the server's log, not for the visitor.
    console.error('Contact mail failed:', error)
    response.status(502).json({ error: 'The message could not be sent, so try again in a moment.' })
    return
  }

  response.json({ ok: true })
})
