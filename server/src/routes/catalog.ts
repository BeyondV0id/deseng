import { Router } from 'express'
import { and, asc, desc, eq, isNull, ne, or, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { resource, userResource } from '../db/schema.js'
import { serializeResource, serializeSubmission } from '../lib/serialize.js'
import { resolveImages } from '../lib/metadata.js'
import { readString, readUrl } from '../lib/parse.js'
import { loadSession, requireSession, sessionUser } from '../middleware/session.js'

export const catalogRouter = Router()

/**
 * The catalogue, in its fixed order, with this account's favourites and
 * filings folded in. Reading it does not require a session: the app asks for
 * one before it renders, but the catalogue itself is shared and public.
 *
 * A submission waits in review, so it is only part of that shared catalogue
 * once it is approved. The filter is in the query rather than in the client,
 * because an entry that has not been approved must not travel to anyone.
 */
catalogRouter.get('/catalog', loadSession, async (_request, response) => {
  const userId = response.locals.session?.user.id

  // The anonymous catalogue is one shared document and the biggest payload
  // the app ships, so let browsers and the CDN hold it briefly: a minute at
  // the edge with stale-while-revalidate keeps repeat visits instant while
  // an approved submission still appears within the minute. A signed-in
  // response carries that account's own favourites and filings, so it is
  // never shared-cached. Vary keeps the two apart where a cache sees both.
  if (userId) {
    response.setHeader('Cache-Control', 'private, no-cache')
  } else {
    response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60, stale-while-revalidate=300')
    response.setHeader('Vary', 'Cookie')
  }

  const [rows, states] = await Promise.all([
    db
      .select()
      .from(resource)
      .where(
        or(
          // Every row the library was seeded with has no submitter, so this is
          // what keeps the hand-kept catalogue whole: those entries predate
          // review and must never vanish from the shelf. A submission also
          // loses its submitter when that account is deleted, which is why the
          // declined verdict is excluded here: a listing the owner turned down
          // must not come back just because its author left.
          and(isNull(resource.submittedById), ne(resource.reviewStatus, 'declined')),
          eq(resource.reviewStatus, 'approved'),
          // The account that sent an entry still sees it while it waits, which
          // is what lets its author follow it in the catalogue.
          userId ? eq(resource.submittedById, userId) : undefined,
        ),
      )
      .orderBy(asc(resource.rank), asc(resource.name)),
    userId
      ? db.select().from(userResource).where(eq(userResource.userId, userId))
      : Promise.resolve([]),
  ])

  const stateByResource = new Map(states.map((state) => [state.resourceId, state]))

  response.json({
    resources: rows.map((row) => serializeResource(row, stateByResource.get(row.id))),
  })
})

/**
 * This account's own submissions, newest first. The catalogue itself is shared
 * and public; this is the one read that is not, so it sits behind the session
 * and filters on the submitter rather than on a view the client names.
 */
catalogRouter.get('/submissions', loadSession, requireSession, async (_request, response) => {
  const user = sessionUser(response)
  const rows = await db
    .select()
    .from(resource)
    .where(eq(resource.submittedById, user.id))
    .orderBy(desc(resource.createdAt), asc(resource.name))

  response.json({ submissions: rows.map(serializeSubmission) })
})

const maxName = 120
const maxDescription = 500
const minDescription = 30
const maxCategory = 60

/**
 * A submitted resource joins the shared catalogue under the account that added
 * it, at the end of the order, and is filed to nothing until its author saves
 * it like any other entry.
 */
catalogRouter.post('/catalog', loadSession, requireSession, async (request, response) => {
  const user = sessionUser(response)
  const name = readString(request.body?.name, maxName)
  const url = readUrl(request.body?.url)
  const category = readString(request.body?.category, maxCategory)
  const description = readString(request.body?.description, maxDescription)

  if (!name) {
    response.status(400).json({ error: 'Give the resource a name.' })
    return
  }
  if (!url) {
    response.status(400).json({ error: 'Enter a valid web address.' })
    return
  }
  if (!category) {
    response.status(400).json({ error: 'Choose a category.' })
    return
  }
  if (!description || description.length < minDescription) {
    response.status(400).json({ error: `Describe the listing in at least ${minDescription} characters.` })
    return
  }

  const existing = await db.select().from(resource).where(eq(resource.url, url)).limit(1)
  if (existing.length > 0) {
    response.status(409).json({ error: 'That address is already in the catalogue.' })
    return
  }

  const [{ nextRank }] = await db
    .select({ nextRank: sql<number>`coalesce(max(${resource.rank}), 0) + 1` })
    .from(resource)

  const [created] = await db
    .insert(resource)
    .values({
      id: crypto.randomUUID(),
      name,
      url,
      description,
      category,
      rank: nextRank,
      submittedById: user.id,
    })
    .returning()

  // The row exists before its picture is resolved, so a slow or unreachable
  // site still leaves a usable entry. The resolver is time-boxed and only
  // ever returns URLs; the browser loads the image from its own host.
  const images = await resolveImages(url)
  const [row] = await db
    .update(resource)
    .set({ ...images, imageCheckedAt: new Date() })
    .where(eq(resource.id, created!.id))
    .returning()

  response.status(201).json({ resource: serializeResource(row ?? created!) })
})
