# Reference library MCP server

Lets MCP-capable AIs search the Reference catalogue and suggest prior art for what they are building. The server is `mcp/reference-library.mjs`: a zero-dependency Node stdio server (Node 18 or newer) that reads `server/src/db/catalog.json` and the taxonomy in `client/src/catalog.ts`. No database, no network, no secrets.

## Tools

| Tool | Input | Returns |
| --- | --- | --- |
| `list_shelves` | none | The eight shelves with their tags and per-tag entry counts |
| `search_resources` | `query?`, `shelf?`, `category?`, `limit?` (1-100, default 20) | Entries matching every word, in catalogue rank order, each with its shelf |
| `get_resource` | `name?` or `url?` (exact) | One entry, or `null` |
| `suggest_references` | `building` (one sentence), `limit?` (1-20, default 5) | Closest Observe entries to study and Components entries to build with, plus a note on what to learn from each group |

## Connect your AI

Configuration files are already committed in this repo, so in most clients the server appears with no setup beyond trusting the project:

| Client | File | Notes |
| --- | --- | --- |
| Claude Code | `.mcp.json` | Project-scoped (`--scope project` equivalent). Approve it when Claude Code asks. |
| Cursor | `.cursor/mcp.json` | picked up per project. |
| VS Code | `.vscode/mcp.json` | Uses `${workspaceFolder}`, so it works from any checkout path. Start it from the MCP view in Copilot Chat. |
| OpenCode | `opencode.json` | `mcp.reference-library`, type `local`, enabled. |
| Codex | `.codex/config.toml` | Project-level `mcp_servers` entry. |
| Claude Desktop / others | `claude_desktop_config.json` snippet below | User-scoped, so paste with an absolute path to your checkout. |

Generic snippet for any stdio MCP client:

```json
{
  "mcpServers": {
    "reference-library": {
      "command": "node",
      "args": ["/absolute/path/to/design-library/mcp/reference-library.mjs"]
    }
  }
}
```

## ChatGPT and other chat AIs (no MCP)

ChatGPT cannot run a local MCP server, so it reaches the library over the web. The landing page hero has a "Start with your agent" copy button that copies this prompt, already filled with the deployed origin. Paste it into ChatGPT with browsing or search enabled:

```text
Use the Reference library at <DEPLOYED_ORIGIN> to find references for my next interface.

1. Open <DEPLOYED_ORIGIN>/llms.txt first. It describes the shelves, the catalogue API and the agent tools.
2. Fetch <DEPLOYED_ORIGIN>/api/catalog as JSON and search it yourself. It returns every entry in rank order with name, url, description and category. Never invent entries or links; only cite what the JSON returns.
3. Ask me what I am building: a landing page, an app dashboard, an AI chat interface, a portfolio, a checkout flow, or something else.
4. Suggest examples from the Observe shelf (Product flows, Interaction demos, Identity systems, Visual search) to study, and patterns from the Components shelf (Primitives, UI kits, Micro-motion, Agent UI, Data display) to build with.
5. For each suggestion, give the name, the link, and one line on what I can learn from it: flow shape, states and interaction timing for Observe; anatomy, accessibility and states for Components.
6. End with one recommendation: the Observe entry to model the flow on, and the Components entry to build from.
If browsing or fetching fails, say so plainly instead of guessing, and tell me to enable browsing or search in my settings.
```

The MCP server above is the same method for agents that can run local tools (Claude Code, Cursor, VS Code, OpenCode, Codex); the prompt is the same method for chat AIs that can only browse.

## No MCP? llms.txt and the API

`/llms.txt` on the deployed site describes the library, the shelves and this server for agents that only fetch text. `GET /api/catalog` returns the full catalogue as JSON with no key. For a local checkout without the server running, `server/src/db/catalog.json` is the same data.

## Troubleshooting

- Server does not start: run `node mcp/reference-library.mjs` in a terminal. It prints one readiness line to stderr (with the entry and shelf counts) and waits on stdin. Any stack trace names the missing file; the usual cause is being pointed at the wrong checkout.
- Tools missing in the client: restart the client after adding the config, and check that `node` is on its PATH. Project-scoped configs in Claude Code need one approval prompt.
- Empty search results: words must all match (AND semantics) across name, URL, description and tag. Drop a word, or search by shelf or tag alone with `list_shelves` first.
