/**
 * Owner access is an allowlist of email addresses, not a role on the account.
 * `ADMIN_EMAILS` is read once, at import, so every request answers from the
 * same list and a trailing comma or a stray space cannot change who gets in.
 * An empty list means nobody is an owner, which is the safe default for a
 * deploy that has not named one.
 */
const ownerEmails: readonly string[] = Object.freeze(
  (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((address) => address.trim().toLowerCase())
    .filter(Boolean),
)

const ownerEmailSet = new Set(ownerEmails)

/** The allowlist as it was read, for a surface that has to name an address. */
export function adminEmails(): string[] {
  return [...ownerEmails]
}

/**
 * Whether a session's email belongs to the owner. Both sides are lower-cased,
 * because an address is not case sensitive and a person may type it either way.
 */
export function isAdminEmail(email: string | null | undefined): boolean {
  return typeof email === 'string' && ownerEmailSet.has(email.trim().toLowerCase())
}
