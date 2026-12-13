/// <reference types="@cloudflare/vitest-plugin/types" />
import { SELF } from "cloudflare:test";
import { describe, it, expect } from "vitest";

describe("greet tool", () => {
  it("returns exactly Hello, Tabiq! for name Tabiq", async () => {
    const response = await SELF.fetch("http://localhost/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Host": "localhost",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "greet",
          arguments: { name: "Tabiq" },
        },
      }),
    });

    const text = await response.text();
    expect(response.status).toBe(200);
    // SSE format: strip "event: message\ndata: " prefix, then parse JSON
    const jsonText = text.replace(/^event: message\ndata: /, "").trim();
    const data = JSON.parse(jsonText);
    const contentText = data.result.content[0].text;
    expect(contentText).toBe("Hello, Tabiq!");
  });
});

describe("get_time tool", () => {
  function parseMcpResponse(text: string) {
    // SSE format: strip "event: message\ndata: " prefix, then parse JSON
    const jsonText = text.replace(/^event: message\ndata: /, "").trim();
    return JSON.parse(jsonText);
  }

  it("with Asia/Karachi returns Karachi local time without UTC Z suffix", async () => {
    const response = await SELF.fetch("http://localhost/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Host": "localhost",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "get_time",
          arguments: { timezone: "Asia/Karachi" },
        },
      }),
    });

    const text = await response.text();
    expect(response.status).toBe(200);
    const data = parseMcpResponse(text);
    const contentText = data.result.content[0].text;
    // Should contain Karachi local time, NOT a Z (UTC) suffix at the end
    expect(contentText).not.toMatch(/T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    // Should clearly identify the timezone
    expect(contentText).toContain("Asia/Karachi");
  });

  it("without timezone defaults to UTC and clearly labels it", async () => {
    const response = await SELF.fetch("http://localhost/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Host": "localhost",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "get_time",
        },
      }),
    });

    const text = await response.text();
    expect(response.status).toBe(200);
    const data = parseMcpResponse(text);
    const contentText = data.result.content[0].text;
    // Should label as UTC
    expect(contentText).toContain("(UTC)");
    // Should contain a UTC-formatted time (mm/dd/yyyy format from toLocaleString)
    expect(contentText).toMatch(/Current time \(UTC\): \d{2}\/\d{2}\/\d{4}/);
  });

  it("with invalid IANA timezone returns a clear error", async () => {
    const response = await SELF.fetch("http://localhost/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Host": "localhost",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "get_time",
          arguments: { timezone: "Invalid/Timezone" },
        },
      }),
    });

    const text = await response.text();
    expect(response.status).toBe(200);
    const data = parseMcpResponse(text);
    const contentText = data.result.content[0].text;
    // Should return clear error message
    expect(contentText).toContain("Invalid timezone: Invalid/Timezone");
  });
});
