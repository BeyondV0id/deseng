import { useState, type FormEvent } from 'react'
import { Button } from '@/components/arc/button/button'
import { Input } from '@/components/arc/input/input'
import { Textarea } from '@/components/arc/textarea/textarea'
import { ApiError, api } from '@/lib/api'
import { LibraryFooter } from './library-footer'
import styles from './contact-content.module.css'

/**
 * The Contact page asks one person to write to another, so the field rules are
 * the server's own: the same lengths and the same sentences, checked here
 * first, so a mistyped field is answered without a round trip.
 */
const maxName = 80
const maxEmail = 160
const maxSubject = 120
const minMessage = 20
const maxMessage = 2000

type Field = 'name' | 'email' | 'subject' | 'message'
type FieldErrors = Partial<Record<Field, string>>

function looksLikeEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function ContactContent() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    setError('')
    setSent(false)

    const problems: FieldErrors = {}
    if (!name.trim()) problems.name = 'Tell us your name.'
    else if (name.trim().length > maxName) problems.name = `Keep your name under ${maxName} characters.`
    if (!email.trim() || !looksLikeEmail(email.trim())) problems.email = 'Enter a valid email address.'
    if (subject.trim().length > maxSubject) problems.subject = `Keep the subject under ${maxSubject} characters.`
    if (message.trim().length < minMessage) problems.message = `Write at least ${minMessage} characters.`
    else if (message.length > maxMessage) problems.message = `Keep the message under ${maxMessage} characters.`

    if (Object.keys(problems).length > 0) {
      setFieldErrors(problems)
      // The first refusal may sit above the fold, so the field that owns it
      // takes focus and the page follows it there.
      const first = (['name', 'email', 'subject', 'message'] as const).find(field => problems[field])
      if (first) document.getElementById(`contact-${first}`)?.focus()
      return
    }

    setFieldErrors({})
    setPending(true)
    try {
      await api.contact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        website,
      })
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
      setWebsite('')
      setSent(true)
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'The message could not be sent, so try again in a moment.')
    } finally {
      setPending(false)
    }
  }

  // Counted after trimming, because that is the length the server reads and the
  // one a refusal is measured against.
  const length = message.trim().length
  const count = length < minMessage
    ? `${length}/${maxMessage} characters, at least ${minMessage}`
    : `${length}/${maxMessage} characters`

  return <section className={styles.contact} aria-labelledby="contact-title">
    <header className="resource-section-header">
      <div className="resource-section-title">
        <h1 id="contact-title">Contact</h1>
        <p className="page-description">
          A question, a broken link, or a placement: write to the person who keeps the library.
        </p>
      </div>
    </header>

    {sent
      ? <p className={styles.sent} role="status">
        Thanks. Your message is on its way to the library, and a reply comes to the address you typed.
      </p>
      : <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.pair}>
          <Input
            id="contact-name"
            label="Your name"
            name="name"
            autoComplete="name"
            maxLength={maxName}
            value={name}
            onChange={event => setName(event.target.value)}
            error={fieldErrors.name}
            required
          />
          <Input
            id="contact-email"
            label="Email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={maxEmail}
            value={email}
            onChange={event => setEmail(event.target.value)}
            error={fieldErrors.email}
            required
          />
        </div>

        <Input
          id="contact-subject"
          label="Subject (optional)"
          name="subject"
          maxLength={maxSubject}
          value={subject}
          onChange={event => setSubject(event.target.value)}
          error={fieldErrors.subject}
        />

        <Textarea
          id="contact-message"
          label="Message"
          name="message"
          placeholder="What would you like to say?"
          description={count}
          rows={6}
          maxLength={maxMessage}
          value={message}
          onChange={event => setMessage(event.target.value)}
          error={fieldErrors.message}
          required
        />

        {/* A field for scripts only: out of the tab order and the a11y tree, and
            kept in the DOM rather than hidden, which is what a crawler checks. */}
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={event => setWebsite(event.target.value)}
          />
        </div>

        <p className={styles.note}>
          Your message goes to the library's inbox. A reply comes to the address you type, so use one you check.
        </p>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <div className={styles.actions}>
          <Button type="submit" variant="primary" size="md" loading={pending}>Send message</Button>
        </div>
      </form>}

    <LibraryFooter />
  </section>
}
