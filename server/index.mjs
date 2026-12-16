/**
 * Vercel Express service entrypoint.
 *
 * This file exists in the repo because Vercel checks that a service
 * entrypoint path exists before running its build command, and the real
 * entry (`dist-vercel/index.mjs`) is a build artifact. Importing it here
 * runs the whole server module exactly as the compiled entry does: routes
 * mount, and the default export is the Express app Vercel invokes.
 */
import app from './dist-vercel/index.mjs'

export default app
