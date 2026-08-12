# AI-Assisted Automation (Playwright MCP) — Optional

This framework does **not** require MCP (Model Context Protocol) to run,
lint, or execute tests. This document exists purely to explain how a
developer can *optionally* connect an AI coding assistant (Claude Desktop,
Claude Code, Cursor, etc.) to a live Playwright browser session for this
project, using Microsoft's official [`@playwright/mcp`](https://github.com/microsoft/playwright-mcp)
server.

## What it does

`@playwright/mcp` exposes a running Chromium instance to an MCP-compatible
AI client as a set of tools (navigate, click, fill, snapshot the DOM,
etc.). This lets an assistant help you **explore the app, discover
selectors, or draft a new Page Object method** interactively, instead of
guessing at markup from a screenshot.

It is a *development-time convenience only* — it is not part of the test
run, the CI pipeline, or the shipped framework code.

## How to enable it (opt-in, not installed by default)

```bash
npx @playwright/mcp@latest --help
```

Then add it to your AI client's MCP server configuration (for example, in
Claude Desktop's `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

## How developers can use it

Once connected, you can ask the assistant to open the app under test,
inspect a page, and suggest selectors or a Page Object method — then
review and commit that code yourself, the same as any other change. It
does not write directly into this repository.

## Security precautions — read before enabling

- **Never** point the MCP browser session at production data you don't
  want an AI tool observing. Use a test/staging tenant.
- **Never** let the assistant read `.env`, fill in real credentials from
  it, or paste secrets into a prompt. Log in manually in the MCP browser
  session if credentials are needed, the same way you would when manually
  exploring the app.
- Treat anything the MCP server can see (page content, network requests)
  as visible to the AI provider per their data-handling policy — do not
  enable this against pages containing member PII, payment details, or
  other sensitive data unless your organization has approved that.
- This is a local development tool. It must never be added to CI,
  `playwright.config.js`, or any script that runs automatically.
