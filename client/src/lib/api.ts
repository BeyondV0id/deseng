import type { Resource } from '@/catalog'
import type { LibraryMoodboard, LibrarySubmission, SubmissionState } from '@/lib/library-types'

/**
 * The client's whole view of the API. One fetch helper, one error type, and
 * the session cookie travels with every call because both live on one origin.
 */

export type SocialProvider = 'google' | 'github'
export type ServerConfig = { socialProviders: SocialProvider[] }

/** What the Contact page sends. The server trims and caps every field. */
export type ContactMessage = {
  name: string
  email: string
  subject: string
  message: string
  /** A field no person fills in. When it carries anything, the send is dropped. */
  website?: string
}

/**
 * One submission as the owner reads it on `/admin`: the entry, who sent it,
 * when it arrived, and where its review stands. Wider than the author's own
 * `LibrarySubmission` because the owner decides, so it carries the submitter.
 */
export type AdminSubmission = {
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

export type SubmissionCounts = {
  pending: number
  approved: number
  declined: number
  total: number
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  })

  const payload = await response.json().catch(() => null) as { error?: string } | null

  if (!response.ok) {
    throw new ApiError(payload?.error ?? 'The server could not complete that request.', response.status)
  }

  return payload as T
}

export const api = {
  config: () => request<ServerConfig>('/api/config'),

  catalog: () => request<{ resources: Resource[] }>('/api/catalog'),

  submitResource: (input: Pick<Resource, 'name' | 'url' | 'description' | 'category'>) =>
    request<{ resource: Resource }>('/api/catalog', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  moodboards: () => request<{ moodboards: LibraryMoodboard[] }>('/api/moodboards'),

  /** This account's own submissions, newest first. */
  submissions: () => request<{ submissions: LibrarySubmission[] }>('/api/submissions'),

  createMoodboard: (input: { name: string; color: string; description: string }) =>
    request<{ moodboard: LibraryMoodboard }>('/api/moodboards', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateMoodboard: (id: string, input: Partial<Pick<LibraryMoodboard, 'name' | 'color' | 'description'>>) =>
    request<{ moodboard: LibraryMoodboard }>(`/api/moodboards/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  deleteMoodboard: (id: string) =>
    request<{ id: string }>(`/api/moodboards/${id}`, { method: 'DELETE' }),

  setResourceState: (id: string, patch: { favorite?: boolean; moodboardId?: string | null }) =>
    request<{ resource: Resource }>(`/api/resources/${id}/state`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  /** The Contact page's message. Public: sending one asks for no account. */
  contact: (input: ContactMessage) =>
    request<{ ok: true }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  /** Owner-only reads and writes. Every call answers 403 to an account off the list. */
  adminSubmissions: () =>
    request<{ submissions: AdminSubmission[]; counts: SubmissionCounts }>('/api/admin/submissions'),

  setSubmissionState: (id: string, state: SubmissionState) =>
    request<{ submission: AdminSubmission }>(`/api/admin/submissions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ state }),
    }),

  deleteSubmission: (id: string) =>
    request<{ id: string }>(`/api/admin/submissions/${id}`, { method: 'DELETE' }),
}
