https://learn-mcp-step-01.aurawall.workers.dev/mcp

# Step 01: Hello World - Notes

**Live /mcp URL:** https://learn-mcp-step-01.aurawall.workers.dev/mcp

## Implementation Summary
- **Framework & Runtime:** Cloudflare Workers with TypeScript 7 (`noEmit`, moduleResolution: bundler) and Cloudflare Workers runtime (Node.js compatibility on by default).
- **MCP Server:** Stateless Streamable HTTP server at `/mcp` using Cloudflare's `createMcpHandler` from `agents/mcp/server` and MCP SDK v2 (`@modelcontextprotocol/server` v2.4.0).
- **Tools Implemented:**
  1. `greet`: requires a `name` string, returns a friendly greeting (`Hello, <name>!`).
  2. `get_time`: optional IANA `timezone` parameter (e.g. `Asia/Karachi`), returns localized current time or explicit UTC default / clear error on invalid timezone.
- **Stateless Architecture:** A fresh `McpServer` instance is created inside the handler factory function per request, ensuring zero module-level state leakage.
- **Testing:** Comprehensive test suite with 5 tests (20-concurrent request concurrency test in `test/concurrency.test.ts` and 4 validation tests for `greet` and `get_time` in `test/get-time-validation.test.ts`) all passing successfully.

## Reflection
- **What I learned:** How to set up a remote MCP server on Cloudflare Workers using the stateless `createMcpHandler` and MCP SDK v2, ensuring proper factory-based isolation between concurrent requests and robust timezone formatting.
- **What was hard:** Aligning the modern 2026-07-28 MCP spec architecture (stateless Streamable HTTP, no sessions, no module-level state) with Cloudflare Workers configuration and robust IANA timezone error handling.
- **What I will learn next on my own:** Designing robust tool schemas and resource primitives in Step 02.
