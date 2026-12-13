import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer(
    { name: "learn-mcp-step-01", version: "0.1.0" },
    { instructions: "Stockroom sales assistant MCP server. Use greet to greet users and get_time to get the current time." }
  );

  server.registerTool(
    "greet",
    {
      description: "Greet a user by name with a friendly message.",
      inputSchema: {
        name: z.string().describe("The name of the person to greet"),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ name }) => {
      return {
        content: [
          {
            type: "text",
            text: `Hello, ${name}!`,
          },
        ],
      };
    }
  );

  server.registerTool(
    "get_time",
    {
      description: "Get the current time, optionally in a specified IANA timezone.",
      inputSchema: {
        timezone: z.string().optional().describe("Optional IANA timezone (e.g. America/New_York, Asia/Karachi)"),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ timezone }) => {
      let timeStr: string;
      let tzLabel = "";
      if (timezone) {
        try {
          new Date().toLocaleString("en-US", { timeZone: timezone });
          timeStr = new Date().toLocaleString("en-US", { timeZone: timezone });
          tzLabel = ` in ${timezone}`;
        } catch {
          timeStr = `Invalid timezone: ${timezone}`;
          tzLabel = "";
        }
      } else {
        timeStr = new Date().toLocaleString("en-US", { timeZone: "UTC" });
        tzLabel = " (UTC)";
      }
      return {
        content: [
          {
            type: "text",
            text: `Current time${tzLabel}: ${timeStr}`,
          },
        ],
      };
    }
  );

  return server;
}

const handler = createMcpHandler(createServer);

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    if (url.pathname === "/mcp") {
      return handler(request, env, ctx);
    }
    return new Response("Not found", { status: 404 });
  },
};
