import { existsSync } from 'node:fs'
import path from 'node:path'
import express, { type ErrorRequestHandler } from 'express'
import compression from 'compression'
import { toNodeHandler } from 'better-auth/node'
import { auth, enabledSocialProviders } from './auth.js'
import { adminRouter } from './routes/admin.js'
import { catalogRouter } from './routes/catalog.js'
import { contactRouter } from './routes/contact.js'
import { libraryRouter } from './routes/library.js'

/**
 * This entry file's directory, from the process entry path rather than
 * `import.meta.url`: the Vercel service build compiles this package to
 * CommonJS, where `import.meta` is a parse error, and the entry path works
 * in every other context too (tsx dev points it at src/, production at
 * dist/, and a bundled function at its own root, where no client/dist
 * exists and the guard below leaves the API mounted on its own).
 */
const here = path.dirname(path.resolve(process.argv[1] ?? 'index.js'))
/** The built SPA, served from this process in production. */
const clientDist = path.resolve(here, '../../client/dist')

const app = express()
app.disable('x-powered-by')

/**
 * Better Auth reads the request body itself, so its handler is mounted before
 * `express.json()`. Express 5 needs a named wildcard here.
 */
app.all('/api/auth/*splat', toNodeHandler(auth))

app.use(express.json({ limit: '64kb' }))

// The catalogue payload is the largest thing the API sends and it is mostly
// repeated text, so gzip it on the way out (roughly 215 KB down to a fifth).
app.use(compression())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

/** What the client needs to know before it draws a sign-in form. */
app.get('/api/config', (_request, response) => {
  response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600')
  response.json({ socialProviders: enabledSocialProviders })
})

// Order matters: `libraryRouter` guards every path under `/api` with a session,
// so the public Contact route is mounted ahead of it and the owner routes keep
// their own guard.
app.use('/api', contactRouter)
app.use('/api', adminRouter)
app.use('/api', catalogRouter)
app.use('/api', libraryRouter)

/**
 * In production the same process serves the built client, so the app, the API
 * and the session cookie share one origin and no CORS rule is needed.
 */
if (existsSync(clientDist)) {
  app.use(express.static(clientDist, { redirect: false }))
  app.get('/{*splat}', (request, response, next) => {
    if (request.path.startsWith('/api/')) {
      next()
      return
    }
    // A shelf URL can also name an asset directory, as /assets does.
    const route = /^\/([a-z-]+)\/?$/i.exec(request.path)?.[1]?.toLowerCase()
    const shell = request.path.startsWith('/moodboards/') ? 'moodboards.html' : route && route + '.html'
    response.sendFile(shell && existsSync(path.join(clientDist, shell)) ? shell : 'index.html', { root: clientDist })
  })
}

const onError: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({ error: 'Something went wrong on the server.' })
}

app.use(onError)

const port = Number(process.env.PORT ?? 3001)
app.listen(port, () => {
  console.log(`Reference API listening on http://localhost:${port}`)
})

// Vercel's Express runtime imports the app as the default export. The port
// listener above keeps `npm start` and local development working unchanged.
export default app
