#!/usr/bin/env node
/**
 * Reference library MCP server.
 *
 * Lets any MCP-capable AI (Claude Code, Cursor, VS Code, OpenCode, Codex)
 * search this catalogue and ask what to study for what it is building.
 * Zero dependencies: plain JSON-RPC 2.0 over stdio, reading the same seed
 * catalogue the API serves (server/src/db/catalog.json) and the same
 * taxonomy the client renders (client/src/catalog.ts). No network, no
 * database, no secrets, so it runs anywhere the repo is checked out.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')

const catalogue = JSON.parse(readFileSync(join(root, 'server/src/db/catalog.json'), 'utf8'))
const resources = catalogue.resources ?? []

/**
 * The eight shelves and their tags, read from the client's taxonomy so this
 * server can never disagree with the app about where a tag belongs.
 */
function readTaxonomy() {
  const source = readFileSync(join(root, 'client/src/catalog.ts'), 'utf8')
  const shelves = []
  for (const match of source.matchAll(/label:\s*'([^']+)'[\s\S]*?categories:\s*\[([^\]]*)\]/g)) {
    const categories = [...match[2].matchAll(/'([^']+)'/g)].map((entry) => entry[1])
    if (categories.length > 0) shelves.push({ shelf: match[1], categories })
  }
  return shelves
}

const shelves = readTaxonomy()
const shelfOfCategory = new Map()
for (const { shelf, categories } of shelves) {
  for (const category of categories) shelfOfCategory.set(category, shelf)
}

function withShelf(resource) {
  return { ...resource, shelf: shelfOfCategory.get(resource.category) ?? null }
}

const stopwords = new Set(['with', 'from', 'that', 'this', 'your', 'have', 'will', 'into', 'some', 'what', 'when', 'file', 'page', 'pages', 'made', 'well', 'clean', 'small', 'like', 'over', 'under'])

function words(text) {
  return String(text ?? '').toLowerCase().match(/[a-z0-9]+/g)?.filter((word) => word.length > 3 && !stopwords.has(word)) ?? []
}

/** Rank order is the file order, so a filtered list keeps the library's order. */
function search(args) {
  const query = String(args.query ?? '').trim()
  const shelf = args.shelf ? String(args.shelf).trim() : ''
  const category = args.category ? String(args.category).trim() : ''
  const limit = Math.min(Math.max(Number(args.limit ?? 20) || 20, 1), 100)
  const tokens = words(query)

  return resources
    .filter((resource) => {
      if (category && resource.category !== category) return false
      if (shelf && shelfOfCategory.get(resource.category) !== shelf) return false
      if (tokens.length === 0) return true
      const haystack = `${resource.name} ${resource.url} ${resource.description} ${resource.category}`.toLowerCase()
      return tokens.every((token) => haystack.includes(token))
    })
    .slice(0, limit)
    .map(withShelf)
}

/**
 * What to study for a thing being built: the closest Observe entries (flows
 * and interactions worth copying the shape of) and Components entries
 * (pieces worth building with), scored by word overlap with the brief.
 */
function suggest(args) {
  const building = String(args.building ?? '')
  const tokens = [...new Set(words(building))]
  const limit = Math.min(Math.max(Number(args.limit ?? 5) || 5, 1), 20)

  const score = (resource) => {
    const haystack = `${resource.name} ${resource.description} ${resource.category}`.toLowerCase()
    return tokens.reduce((total, token) => total + (haystack.includes(token) ? 1 : 0), 0)
  }

  const pick = (shelf) => {
    const categoryOrder = new Map((shelves.find((entry) => entry.shelf === shelf)?.categories ?? []).map((category, index) => [category, index]))
    const ranked = resources
      .filter((resource) => shelfOfCategory.get(resource.category) === shelf)
      .map((resource) => ({ resource, points: score(resource) }))
      .sort((a, b) => b.points - a.points)
    // When the brief matches something, zero-score entries only dilute it.
    // When nothing matches, the shelf's own category order is the honest
    // fallback: its first tags are what the shelf exists for.
    const matched = ranked.filter((entry) => entry.points > 0)
    const fallback = [...ranked].sort((a, b) => (categoryOrder.get(a.resource.category) ?? 99) - (categoryOrder.get(b.resource.category) ?? 99))
    return (matched.length > 0 ? matched : fallback)
      .slice(0, limit)
      .map(({ resource }) => withShelf(resource))
  }

  return {
    building,
    observe: pick('Observe'),
    components: pick('Components'),
    note: 'Study the Observe entries for flow shape, interaction timing and naming. Build from the Components entries, checking accessibility and states before styling.',
  }
}

const tools = [
  {
    name: 'list_shelves',
    description: 'List the library shelves (Observe, Read, Create, Build, Components, Assets, Tools, Desk), the tags on each, and how many entries each tag holds.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'search_resources',
    description: 'Search the Reference catalogue by words in name, URL, description or tag. Optionally narrow to one shelf (for example Observe or Components) or one tag. Returns entries in catalogue rank order.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to match, for example "drawer" or "chart"' },
        shelf: { type: 'string', description: 'Shelf label, for example Observe or Components' },
        category: { type: 'string', description: 'Exact tag, for example Micro-motion or Product flows' },
        limit: { type: 'number', description: 'Maximum entries to return, 1 to 100, default 20' },
      },
    },
  },
  {
    name: 'get_resource',
    description: 'Look up one catalogue entry by exact name or URL.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Exact entry name' },
        url: { type: 'string', description: 'Exact entry URL' },
      },
    },
  },
  {
    name: 'suggest_references',
    description: 'Given what the user is building in plain words, return the closest Observe entries to study and the closest Components entries to build with.',
    inputSchema: {
      type: 'object',
      required: ['building'],
      properties: {
        building: { type: 'string', description: 'What is being built, in one sentence' },
        limit: { type: 'number', description: 'Entries per shelf, 1 to 20, default 5' },
      },
    },
  },
]

function callTool(name, args = {}) {
  if (name === 'list_shelves') {
    return shelves.map(({ shelf, categories }) => ({
      shelf,
      categories: categories.map((category) => ({
        category,
        count: resources.filter((resource) => resource.category === category).length,
      })),
    }))
  }
  if (name === 'search_resources') return search(args)
  if (name === 'get_resource') {
    const found = resources.find((resource) =>
      (args.name && resource.name === String(args.name)) || (args.url && resource.url === String(args.url)))
    return found ? withShelf(found) : null
  }
  if (name === 'suggest_references') return suggest(args)
  throw new Error(`Unknown tool: ${name}`)
}

function reply(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, result })}\n`)
}

function replyError(id, code, message) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } })}\n`)
}

const lines = createInterface({ input: process.stdin })
lines.on('line', (line) => {
  if (!line.trim()) return
  let message
  try {
    message = JSON.parse(line)
  } catch {
    return
  }
  const { id, method, params } = message
  const isNotification = id === undefined

  if (method === 'initialize') {
    reply(id, {
      protocolVersion: '2024-11-05',
      capabilities: { tools: {} },
      serverInfo: { name: 'reference-library', version: '1.0.0' },
    })
    return
  }
  if (isNotification) return
  if (method === 'ping') {
    reply(id, {})
    return
  }
  if (method === 'tools/list') {
    reply(id, { tools })
    return
  }
  if (method === 'tools/call') {
    try {
      const value = callTool(params?.name, params?.arguments ?? {})
      reply(id, { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] })
    } catch (error) {
      replyError(id, -32602, error instanceof Error ? error.message : 'Tool call failed.')
    }
    return
  }
  replyError(id, -32601, `Method not found: ${method}`)
})

process.stderr.write(`reference-library MCP server ready (${resources.length} entries, ${shelves.length} shelves)\n`)
