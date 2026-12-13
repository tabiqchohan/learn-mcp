/// <reference types="@cloudflare/vitest-plugin/types" />
import { SELF } from "cloudflare:test";
import { describe, it, expect } from "vitest";

describe("MCP Server Concurrency Test", () => {
  it("handles 20 concurrent greet calls with different names correctly without state leakage", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `User_${i + 1}`);

    const promises = names.map(async (name, index) => {
      const headers = {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Host": "localhost",
      };
      const response = await SELF.fetch("http://localhost/mcp", {
        method: "POST",
        headers,
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: index + 1,
          method: "tools/call",
          params: {
            name: "greet",
            arguments: { name },
          },
        }),
      });

      const text = await response.text();
      if (response.status !== 200) {
        console.error(`Request failed with status ${response.status}:`);
        console.error("Response body:", text);
        console.error("Response headers:", Object.fromEntries(response.headers.entries()));
        console.error("Request headers:", headers);
      }

      expect(response.status).toBe(200);
      return { name, responseText: text };
    });

    const results = await Promise.all(promises);

    for (const { name, responseText } of results) {
      expect(responseText).toContain(`Hello, ${name}!`);
    }
  });
});
