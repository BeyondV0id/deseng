import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatedCounter } from '@/components/arc/animated-counter/animated-counter'
import { Avatar } from '@/components/arc/avatar/avatar'
import { Badge, type BadgeTone } from '@/components/arc/badge/badge'
import { Button } from '@/components/arc/button/button'
import { Dialog, DialogContent } from '@/components/arc/dialog/dialog'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import SegmentedControl, { type Segment } from '@/components/arc/segmented-control/segmented-control'
import { BrandMark } from '@/components/brand/brand-mark'
import { ThemeSync } from '@/components/ui/theme-sync'
import { CheckCircle, Inbox, Key, Timer, Trash, Warning } from '@/components/icons'
import { api, ApiError, type AdminSubmission, type SubmissionCounts } from '@/lib/api'
import type { SubmissionState } from '@/lib/library-types'
import styles from './admin-page.module.css'

/**
 * The owner's review queue. It is a page of its own rather than a view inside
 * the catalogue, because the work is different: reading what people sent, and
 * saying yes or no to it. Everything here is behind `/api/admin`, which answers
 * 403 to an account that is not on the owner list, so this page can be honest
 * about being closed instead of pretending it loaded nothing.
 */

/** The moment a listing arrived, in the reader's own locale, without a clock. */
const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

/** Where a submission stands, said as the state it is in, not as an action. */
const reviewStates: Record<SubmissionState, { label: string; tone: BadgeTone; icon: ReactNode }> = {
  pending: { label: 'In review', tone: 'neutral', icon: <Timer size={13} /> },
  approved: { label: 'Approved', tone: 'neutral', icon: <CheckCircle size={13} /> },
  declined: { label: 'Declined', tone: 'danger', icon: <Warning size={13} /> },
}

/** How a state reads inside a sentence, for the empty result of one filter. */
const filterPhrases: Record<SubmissionState, string> = {
  pending: 'in review',
  approved: 'approved',
  declined: 'declined',
}

const filters: Segment[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'In review' },
  { value: 'approved', label: 'Approved' },
  { value: 'declined', label: 'Declined' },
]

/** Rows drawn while the queue is in flight: the same shapes the real rows take. */
const LOADING_ROWS = 4

type Filter = 'all' | SubmissionState
type Status = 'loading' | 'ready' | 'error' | 'forbidden'
type Busy = { id: string; action: SubmissionState | 'delete' }

function isSubmissionState(value: string): value is SubmissionState {
  return value === 'pending' || value === 'approved' || value === 'declined'
}

/** The row list is the whole set, so the readout is counted from it and can
 *  never drift from the rows it sits above. */
function countSubmissions(rows: AdminSubmission[]): SubmissionCounts {
  const counts: SubmissionCounts = { pending: 0, approved: 0, declined: 0, total: rows.length }
  for (const row of rows) counts[row.state] += 1
  return counts
}

/** The site an entry points at, so the queue names the address it adds. */
function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback
}

function SkeletonList() {
  return <ul className={styles.list} aria-hidden="true">
    {Array.from({ length: LOADING_ROWS }, (_, row) => <li key={row} className={styles.item}>
      <div className={styles.row}>
        <span className={styles.skeletonMark} />
        <span className={styles.copy}>
          <span className={`${styles.skeletonBar} ${styles.skeletonName}`} />
          <span className={`${styles.skeletonBar} ${styles.skeletonDescription}`} />
          <span className={`${styles.skeletonBar} ${styles.skeletonMeta}`} />
        </span>
      </div>
    </li>)}
  </ul>
}

/** The four numbers the owner reads first, each one a number that changes. */
function Readout({ counts }: { counts: SubmissionCounts }) {
  const stats = [
    { label: 'In review', value: counts.pending },
    { label: 'Approved', value: counts.approved },
    { label: 'Declined', value: counts.declined },
    { label: 'Total', value: counts.total },
  ]

  return <section className={styles.readout} aria-label="Submission counts">
    {stats.map(stat => <div key={stat.label} className={styles.stat}>
      <AnimatedCounter label={stat.label} value={stat.value} />
    </div>)}
  </section>
}

function SubmissionRow({ submission, busy, onDecide, onAskDelete }: {
  submission: AdminSubmission
  busy: Busy | null
  onDecide: (submission: AdminSubmission, state: SubmissionState) => void
  onAskDelete: (submission: AdminSubmission) => void
}) {
  const state = reviewStates[submission.state]
  // One write at a time: a second verdict while the first is in flight could
  // land on a row the owner has already moved on from.
  const locked = busy !== null
  const working = busy !== null && busy.id === submission.id ? busy.action : null

  return <li className={styles.item}>
    <article className={styles.row}>
      {/* The site's own mark, or the entry's initials. Decorative: the name
          beside it already says which entry this is. */}
      <span className={styles.mark} aria-hidden="true">
        <Avatar name={submission.name} src={submission.faviconUrl ?? undefined} size="md" />
      </span>

      <div className={styles.copy}>
        <div className={styles.headingLine}>
          <a className={styles.name} href={submission.url} target="_blank" rel="noreferrer noopener">
            {submission.name}
          </a>
          <Badge className={styles.state} tone={state.tone} size="sm" icon={state.icon}>{state.label}</Badge>
        </div>

        <p className={styles.description}>{submission.description}</p>

        <p className={styles.meta}>
          <span className={styles.category}>{submission.category}</span>
          <span className={styles.metaDot} aria-hidden="true" />
          <span className={styles.host}>{hostOf(submission.url)}</span>
          <span className={styles.metaDot} aria-hidden="true" />
          <span className={styles.sender}>
            {submission.submittedBy
              ? <>
                <span className={styles.senderName}>{submission.submittedBy.name}</span>
                <span className={styles.senderEmail}>{submission.submittedBy.email}</span>
              </>
              : 'No account on it'}
          </span>
          <span className={styles.metaDot} aria-hidden="true" />
          <time dateTime={submission.submittedAt}>{dateFormat.format(new Date(submission.submittedAt))}</time>
        </p>
      </div>

      <div className={styles.actions}>
        <Button
          variant="secondary"
          size="md"
          aria-label={`Approve ${submission.name}`}
          disabled={locked || submission.state === 'approved'}
          loading={working === 'approved'}
          onClick={() => onDecide(submission, 'approved')}
        >Approve</Button>
        <Button
          variant="secondary"
          size="md"
          aria-label={`Decline ${submission.name}`}
          disabled={locked || submission.state === 'declined'}
          loading={working === 'declined'}
          onClick={() => onDecide(submission, 'declined')}
        >Decline</Button>
        {/* Destructive, so it only ever opens the confirmation. */}
        <Button
          variant="ghost"
          size="md"
          aria-label={`Delete ${submission.name}`}
          disabled={locked}
          onClick={() => onAskDelete(submission)}
        ><Trash size={16} aria-hidden="true" /></Button>
      </div>
    </article>
  </li>
}

export function AdminPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<Status>('loading')
  const [submissions, setSubmissions] = useState<AdminSubmission[]>([])
  const [listError, setListError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState<Filter>('all')
  const [busy, setBusy] = useState<Busy | null>(null)
  const [actionError, setActionError] = useState('')
  const [target, setTarget] = useState<AdminSubmission | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const refresh = useCallback(() => setAttempt(current => current + 1), [])

  useEffect(() => {
    let live = true
    // A reload keeps the rows on screen while the new copy is in flight, so a
    // refresh never blinks back to the skeleton; the first read has nothing to
    // keep, so it starts on one.
    setStatus(current => current === 'ready' ? current : 'loading')
    api.adminSubmissions()
      .then(result => {
        if (!live) return
        setSubmissions(result.submissions)
        setListError('')
        setActionError('')
        setStatus('ready')
      })
      .catch((error: unknown) => {
        if (!live) return
        // A closed page is a different answer from a broken one, and the only
        // one that must not offer a retry.
        if (error instanceof ApiError && error.status === 403) {
          setStatus('forbidden')
          return
        }
        setListError(errorMessage(error, 'The submissions did not load.'))
        setStatus('error')
      })
    return () => { live = false }
  }, [attempt])

  const counts = useMemo(() => countSubmissions(submissions), [submissions])

  const visible = useMemo(
    () => filter === 'all' ? submissions : submissions.filter(row => row.state === filter),
    [filter, submissions],
  )

  async function decide(submission: AdminSubmission, state: SubmissionState) {
    if (busy) return
    setBusy({ id: submission.id, action: state })
    setActionError('')
    try {
      // The answer is the row itself, so only that row changes; the server has
      // already recorded the verdict by the time it arrives.
      const result = await api.setSubmissionState(submission.id, state)
      setSubmissions(rows => rows.map(row => row.id === result.submission.id ? result.submission : row))
    } catch (error) {
      setActionError(errorMessage(error, 'The review could not be saved.'))
    } finally {
      setBusy(null)
    }
  }

  function askDelete(submission: AdminSubmission) {
    setTarget(submission)
    setDeleteError('')
    setDeleteOpen(true)
  }

  async function confirmDelete() {
    if (!target || busy) return
    setBusy({ id: target.id, action: 'delete' })
    setDeleteError('')
    try {
      await api.deleteSubmission(target.id)
      setSubmissions(rows => rows.filter(row => row.id !== target.id))
      setDeleteOpen(false)
    } catch (error) {
      setDeleteError(errorMessage(error, 'The submission could not be deleted.'))
    } finally {
      setBusy(null)
    }
  }

  const emptyFilter = filter === 'all' ? 'waiting' : filterPhrases[filter]

  return <main className={styles.page}>
    <ThemeSync />

    <div className={styles.shell}>
      <Link className={styles.brand} to="/" aria-label="Reference home">
        <BrandMark />
        <span>Reference</span>
      </Link>

      <header className={styles.intro}>
        <h1 className={styles.title}>Submissions</h1>
        <p className={styles.lead}>Every listing sent to the library, newest first, with where each one stands. Approving one puts it in the catalogue.</p>
      </header>

      {status === 'loading' && <section aria-busy="true" aria-label="Loading submissions"><SkeletonList /></section>}

      {status === 'error' && <EmptyState
        className={styles.stateBlock}
        title="The submissions did not load"
        description={listError}
        icon={<Warning size={22} />}
        action={<Button variant="secondary" size="md" onClick={refresh}>Retry</Button>}
      />}

      {status === 'forbidden' && <EmptyState
        className={styles.stateBlock}
        title="This page is for the owner"
        description="Your account is signed in, but it is not on the owner list, so there is nothing here for you to review. The library itself is open as usual."
        icon={<Key size={22} />}
        action={<Button variant="secondary" size="md" onClick={() => navigate('/')}>Back to the library</Button>}
      />}

      {status === 'ready' && <>
        <Readout counts={counts} />

        <div className={styles.toolbar}>
          <SegmentedControl
            className={styles.filters}
            label="Filter submissions by state"
            options={filters}
            value={filter}
            onValueChange={next => {
              if (next === 'all' || isSubmissionState(next)) setFilter(next)
            }}
          />
          <Button
            variant="ghost"
            size="md"
            onClick={refresh}
          >Refresh</Button>
        </div>

        {actionError ? <p className={styles.alert} role="alert">
          <Warning size={15} aria-hidden="true" />
          <span>{actionError}</span>
        </p> : null}

        {visible.length > 0
          ? <ul className={styles.list}>
            {visible.map(submission => <SubmissionRow
              key={submission.id}
              submission={submission}
              busy={busy}
              onDecide={decide}
              onAskDelete={askDelete}
            />)}
          </ul>
          : submissions.length === 0
            ? <EmptyState
              className={styles.stateBlock}
              title="Nothing waiting"
              description="No one has sent a listing yet. When one arrives it lands here for review."
              icon={<Inbox size={22} />}
            />
            : <EmptyState
              className={styles.stateBlock}
              title="Nothing in this filter"
              description={`No submission is ${emptyFilter} right now. Switch to All to see the ${counts.total} already here.`}
              icon={<Inbox size={22} />}
              action={<Button variant="secondary" size="md" onClick={() => setFilter('all')}>Show all</Button>}
            />}
      </>}
    </div>

    <Dialog
      open={deleteOpen}
      onOpenChange={next => {
        // While the delete is in flight the window stays put, so the answer
        // lands in the window that asked the question.
        if (!next && busy?.action === 'delete') return
        setDeleteOpen(next)
      }}
    >
      {target ? <DialogContent
        title="Delete this submission?"
        description={`${target.name} leaves the library for good, along with every account's save of it.`}
      >
        <p className={styles.dialogNote}>Declining it instead keeps the entry out of the catalogue and leaves the record in place.</p>
        {deleteError ? <p className={styles.dialogError} role="alert">{deleteError}</p> : null}
        <div className={styles.dialogActions}>
          <Button
            variant="secondary"
            size="md"
            disabled={busy?.action === 'delete'}
            onClick={() => setDeleteOpen(false)}
          >Keep it</Button>
          <Button
            variant="danger"
            size="md"
            loading={busy?.action === 'delete'}
            onClick={confirmDelete}
          >Delete</Button>
        </div>
      </DialogContent> : null}
    </Dialog>
  </main>
}
