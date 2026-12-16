/**
 * Vercel Express service entrypoint (CommonJS).
 *
 * Vercel packages a service entrypoint as /var/task/index.js and loads it
 * through the CommonJS loader, renaming away any `.mjs` extension, so the
 * ESM build this repo ships locally cannot run there directly. The service
 * build (`npm run build:cjs`) instead bundles the compiled server into one
 * CommonJS file at dist-cjs/index.cjs, and this committed shim re-exports
 * its Express app as the handler. The bundle also keeps the app's own
 * listen() call, which is a no-op cost in a function sandbox.
 */
const bundle = require('./dist-cjs/index.cjs')

module.exports = bundle.default ?? bundle
module.exports.default = module.exports
