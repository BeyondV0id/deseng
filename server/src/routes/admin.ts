import { Router, type RequestHandler } from 'express'
import { and, asc, desc, eq, isNotNull } from 'drizzle-orm'
import { db } from '../db/index.js'
import { resource, user } from '../db/schema.js'
import { isAdminEmail } from '../lib/owner.js'
import type { SubmissionState } from '../lib/serialize.js'
import { loadSession, requireSession, sessionUser } from '../middleware/session.js'

/**
 * The owner's review surface. Every route here reads or writes a submission,
 * so everything under `/admin` sits behind a session and then behind the
 * allowlist: an account with no session is answered 401 by `requireSession`,
 * and an account that is not on `ADMIN_EMAILS` is answered 403 before a
 * handler runs.
 *
 * The mount is path-scoped on purpose. This router is mounted on the same
 * `/api` prefix as the catalogue, and a bare `router.use` would put the gate in
 * front of every request that passes through it, including the public
 * catalogue.
 */
export const adminRouter = Router()

const requireOwner: RequestHandler = (_request, response, next) => {
  if (!isAdminEmail(sessionUser(response).email)) {
    response.status(403).json({ error: 'This page is for the owner.' })
    return
  }
  next()
}

adminRouter.use('/admin', loadSession, requireSession, requireOwner)

/** One submission as the owner reads it. The shape mirrors `AdminSubmission`
 *  on the client: the entry, who sent it, when, and where the review stands. */
type AdminSubmission = {
  id: string
  name: string
  url: string
  description: string
  category: string
  faviconUrl: string | null
  imageUrl: string | null
  submittedAt: string
  state: SubmissionState
  submittedBy: { name: string; email: string } | null
}

/**
 * The columns every read of the list needs. The submitter is joined rather
 * than looked up per row, so one query answers the whole surface. A submission
 * whose submitter deleted their account has already been detached by the
 * foreign key, which is why the join is a left one and the submitter can be
 * absent from the result.
 */
const submissionColumns = {
  id: resource.id,
  name: resource.name,
  url: resource.url,
  description: resource.description,
  category: resource.category,
  faviconUrl: resource.faviconUrl,
  imageUrl: resource.imageUrl,
  createdAt: resource.createdAt,
  reviewStatus: resource.reviewStatus,
  submitterName: user.name,
  submitterEmail: user.email,
}

type SubmissionRow = {
  id: string
  name: string
  url: string
  description: string
  category: string
  faviconUrl: string | null
  imageUrl: string | null
  createdAt: Date
  reviewStatus: string
  submitterName: string | null
  submitterEmail: string | null
}

/** The column is plain text, so anything unexpected is read as still waiting. */
function readState(value: string): SubmissionState {
  return value === 'approved' || value === 'declined' ? value : 'pending'
}

function toAdminSubmission(row: SubmissionRow): AdminSubmission {
  return {
    id: row.id,
    name: row.name,
    url: row.url,
    description: row.description,
    category: row.category,
    faviconUrl: row.faviconUrl,
    imageUrl: row.imageUrl,
    submittedAt: row.createdAt.toISOString(),
    state: readState(row.reviewStatus),
    submittedBy: row.submitterEmail
      ? { name: row.submitterName ?? row.submitterEmail, email: row.submitterEmail }
      : null,
  }
}

/**
 * Every submission, newest first, with the counts the readout above the list
 * shows. Only rows an account sent are submissions: a row with no submitter is
 * part of the hand-kept catalogue and is not in this queue.
 */
adminRouter.get('/admin/submissions', async (_request, response) => {
  const rows = await db
    .select(submissionColumns)
    .from(resource)
    .leftJoin(user, eq(resource.submittedById, user.id))
    .where(isNotNull(resource.submittedById))
    .orderBy(desc(resource.createdAt), asc(resource.name))

  const submissions = rows.map(toAdminSubmission)

  // Counted from the same read the list came from, so the readout can never
  // disagree with the rows below it.
  const counts = { pending: 0, approved: 0, declined: 0, total: submissions.length }
  for (const submission of submissions) counts[submission.state] += 1

  response.json({ submissions, counts })
})

/** The only two verdicts an owner hands down. A submission starts pending. */
const verdicts = ['approved', 'declined'] as const

/**
 * Records the verdict on one submission. The update is scoped to rows an
 * account sent, so an id that belongs to the hand-kept catalogue is unknown
 * here even though the row exists: the review queue cannot be pointed at the
 * library's own entries.
 */
adminRouter.patch('/admin/submissions/:id', async (request, response) => {
  const state = verdicts.find((verdict) => verdict === request.body?.state)
  if (!state) {
    response.status(400).json({ error: 'A submission can only be approved or declined.' })
    return
  }

  const [updated] = await db
    .update(resource)
    .set({ reviewStatus: state })
    .where(and(eq(resource.id, request.params.id!), isNotNull(resource.submittedById)))
    .returning({ id: resource.id })

  if (!updated) {
    response.status(400).json({ error: 'That submission is not in the list.' })
    return
  }

  // The answer is the row in the same shape the list uses, so the client can
  // replace one entry without reading the whole queue again.
  const [row] = await db
    .select(submissionColumns)
    .from(resource)
    .leftJoin(user, eq(resource.submittedById, user.id))
    .where(eq(resource.id, updated.id))
    .limit(1)

  if (!row) {
    response.status(400).json({ error: 'That submission is not in the list.' })
    return
  }

  response.json({ submission: toAdminSubmission(row) })
})

/**
 * Removes a submission for good. `user_resource` cascades from `resource`, so
 * every account's save and filing of the entry goes with it; there is nothing
 * left to delete by hand. Scoped to submitted rows for the same reason the
 * verdict is: this must never delete a hand-kept catalogue entry.
 */
adminRouter.delete('/admin/submissions/:id', async (request, response) => {
  const deleted = await db
    .delete(resource)
    .where(and(eq(resource.id, request.params.id!), isNotNull(resource.submittedById)))
    .returning({ id: resource.id })

  if (deleted.length === 0) {
    response.status(400).json({ error: 'That submission is not in the list.' })
    return
  }

  response.json({ id: deleted[0]!.id })
})
