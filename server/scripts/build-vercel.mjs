/**
 * Vercel service build step. Runs after `tsc` (see the `build:vercel` script).
 *
 * Vercel's Express service packages the entrypoint into a function directory
 * whose generated package.json carries no `"type": "module"`, so the plain
 * ESM `dist/*.js` output dies with "Cannot use import statement outside a
 * module". Node loads `.mjs` files as ESM regardless of package type, so
 * this copies `dist` to `dist-vercel`, renames every `.js` file to `.mjs`,
 * and rewrites the relative `.js` import specifiers tsc emitted to match.
 * Local and Railway runs keep using `dist` untouched.
 */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const serverRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(serverRoot, 'dist')
const destination = join(serverRoot, 'dist-vercel')

mkdirSync(destination, { recursive: true })
cpSync(source, destination, { recursive: true })

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const full = join(directory, entry.name)
    if (entry.isDirectory()) {
      walk(full)
    } else if (entry.name.endsWith('.js')) {
      const rewritten = readFileSync(full, 'utf8').replace(/(\.\.?\/[\w.\/-]+)\.js(['"])/g, '$1.mjs$2')
      writeFileSync(`${full.slice(0, -3)}.mjs`, rewritten)
      rmSync(full)
    }
  }
}

walk(destination)
console.log('dist-vercel written')
