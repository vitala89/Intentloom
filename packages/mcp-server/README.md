# @intentloom/mcp-server

Serves named, read-only Intentloom tools and bounded resources over local MCP stdio.

- **Entry points.** `intentloom-mcp` runs the built stdio server. `@intentloom/mcp-server` exposes `handleMcpRequest` and `encodeMcpFrame` to workspace callers.
- **Workspace dependencies.** `@intentloom/application`, `@intentloom/evidence-analysis`, `@intentloom/evidence-git`, and `@intentloom/evidence-provider`, declared as development dependencies for bundling.
- **Tests.** [`tests/`](../../tests/) in `mcp-*.test.ts`.
