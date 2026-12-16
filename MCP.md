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

## Skill

The `reference-library` skill teaches the agent the workflow (ask what is being built, pull Observe examples and Components patterns, explain what to learn from each). It lives in `.agents/skills/reference-library/` (OpenCode, Codex and other skills-aware clients) and `.claude/skills/reference-library/` (Claude Code). Both copies are identical; edit both or re-copy.

## No MCP? llms.txt and the API

`/llms.txt` on the deployed site describes the library, the shelves and this server for agents that only fetch text. `GET /api/catalog` returns the full catalogue as JSON with no key. For a local checkout without the server running, `server/src/db/catalog.json` is the same data.

## Troubleshooting

- Server does not start: run `node mcp/reference-library.mjs` in a terminal. It prints one readiness line to stderr (with the entry and shelf counts) and waits on stdin. Any stack trace names the missing file; the usual cause is being pointed at the wrong checkout.
- Tools missing in the client: restart the client after adding the config, and check that `node` is on its PATH. Project-scoped configs in Claude Code need one approval prompt.
- Empty search results: words must all match (AND semantics) across name, URL, description and tag. Drop a word, or search by shelf or tag alone with `list_shelves` first.
