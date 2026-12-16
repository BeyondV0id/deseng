---
name: reference-library
description: Find design references in the Reference library for what the user is building. Use when the user asks for inspiration, examples, patterns, prior art, "what should this look like", or wants proven UI to study or build with. Asks what is being built first, then pulls examples from the Observe shelf and buildable patterns from the Components shelf via the reference-library MCP server, and explains what to learn from each.
---

# Reference library

Reference is a curated catalogue of design tools, flows and components. Your job when this skill fires: find the user the right prior art for the interface they are about to build, and say what to learn from each entry. Never invent entries. Every name, URL and description must come from the catalogue.

## Step 1: ask what they are building

One short question, with the likely shapes named so they can answer in a word: a landing page, an app dashboard, an AI chat interface, a portfolio or gallery, a checkout flow, or something else ("tell me in one sentence"). If they already said what it is in their message, skip the question and use their words as the brief.

## Step 2: get the shortlist from the MCP server

Use the `reference-library` MCP tools (see `MCP.md` in the repo root if they are not connected):

- `suggest_references` with `{ building: "<their one-sentence brief>" }` returns the closest Observe entries and Components entries in one call.
- `search_resources` to widen or narrow: `{ query, shelf, category, limit }`. Search matches name, URL, description and tag. Entries come back in catalogue rank order, which is the library's own order, not popularity.
- `list_shelves` when you need the taxonomy: eight shelves, their tags and counts.
- `get_resource` with an exact name or URL to confirm one entry before citing it.

If the MCP tools are not available in this session, read `server/src/db/catalog.json` for entries and `client/src/catalog.ts` for the shelf taxonomy, and apply the same shelf split yourself. Say which source you used.

## Step 3: present Observe first, then Components

**Observe** holds recorded flows and interactions to study before building: Product flows, Interaction demos, Identity systems, Visual search. For each pick, say what to learn:

- Flow shape: the order of steps, what is asked and what is deferred, where the empty, loading and error states sit.
- Interaction timing: how a thing enters, moves and settles, and what gets a spring versus a fade.
- Naming and framing: what the screens call things, and how the identity or search system keeps a large surface scannable.

**Components** holds things to build with: Primitives, UI kits, Micro-motion, Agent UI, Data display. For each pick, say what to learn:

- Anatomy and API: the props or hooks, what is unstyled and what is opinionated.
- Accessibility: focus handling, keyboard support, labelling and screen-reader behaviour worth keeping.
- States: hover, press, loading, empty and error behaviour, including anything the piece deliberately does not do.

## Step 4: close with a recommendation

End with one direct suggestion: which Observe entry to model the flow on, which Components entry to build from, and the first thing to check in each. Offer to go deeper on any entry, or to save the shortlist as favourites or a moodboard if the user is signed in to the app (`/favorites`, `/moodboards`). Keep the whole answer tight: names, links, one line each on why it was picked and what to learn.
