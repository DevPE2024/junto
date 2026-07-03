import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { juntoFetch } from "./config.js";

export function createJuntoMcpServer(): McpServer {
  const server = new McpServer({
    name: "junto",
    version: "2.0.0",
  });

  server.tool(
    "junto_scrape",
    "Scrape a URL and return markdown/html via JUNTO (Firecrawl + Browserless fallback)",
    {
      url: z.string().describe("URL to scrape"),
      formats: z.array(z.string()).optional().describe("Output formats: markdown, html, rawHtml"),
    },
    async ({ url, formats }) => {
      const res = await juntoFetch("/scrape", {
        method: "POST",
        body: JSON.stringify({ url, formats: formats ?? ["markdown"] }),
      });
      const data = await res.json();
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        isError: !res.ok,
      };
    },
  );

  server.tool(
    "junto_branding",
    "Extract design system / branding profile from a website via OpenRouter",
    {
      url: z.string().describe("URL to analyze"),
    },
    async ({ url }) => {
      const res = await juntoFetch("/branding", {
        method: "POST",
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        isError: !res.ok,
      };
    },
  );

  server.tool(
    "junto_crawl",
    "Crawl a website and extract content from multiple pages",
    {
      url: z.string().describe("Starting URL"),
      limit: z.number().optional().describe("Max pages (default 10)"),
    },
    async ({ url, limit }) => {
      const res = await juntoFetch("/crawl", {
        method: "POST",
        body: JSON.stringify({ url, limit: limit ?? 10 }),
      });
      const data = await res.json();
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        isError: !res.ok,
      };
    },
  );

  server.tool(
    "junto_map",
    "Discover URLs on a website",
    {
      url: z.string().describe("Site URL"),
      limit: z.number().optional().describe("Max URLs (default 100)"),
    },
    async ({ url, limit }) => {
      const res = await juntoFetch("/map", {
        method: "POST",
        body: JSON.stringify({ url, limit: limit ?? 100 }),
      });
      const data = await res.json();
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        isError: !res.ok,
      };
    },
  );

  server.tool(
    "junto_browser",
    "Run browser automation actions (click, type, wait, screenshot) via Browserless",
    {
      url: z.string().describe("Starting URL"),
      actions: z
        .array(z.record(z.unknown()))
        .optional()
        .describe('Actions array, e.g. [{"type":"click","selector":"button"}]'),
    },
    async ({ url, actions }) => {
      const res = await juntoFetch("/browser", {
        method: "POST",
        body: JSON.stringify({ url, actions: actions ?? [] }),
      });
      const data = await res.json();
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        isError: !res.ok,
      };
    },
  );

  server.tool(
    "junto_screenshot",
    "Take a screenshot of a URL (returns base64 in JSON wrapper)",
    {
      url: z.string().describe("URL to capture"),
      fullPage: z.boolean().optional().describe("Capture full page"),
    },
    async ({ url, fullPage }) => {
      const res = await juntoFetch("/screenshot", {
        method: "POST",
        body: JSON.stringify({ url, fullPage: fullPage ?? false }),
      });
      if (!res.ok) {
        const err = await res.text();
        return { content: [{ type: "text", text: err }], isError: true };
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      const base64 = buffer.toString("base64");
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, format: "png", base64 }, null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "junto_pdf",
    "Generate PDF from a URL (returns base64 in JSON wrapper)",
    {
      url: z.string().describe("URL to convert"),
    },
    async ({ url }) => {
      const res = await juntoFetch("/pdf", {
        method: "POST",
        body: JSON.stringify({ url }),
      });
      if (!res.ok) {
        const err = await res.text();
        return { content: [{ type: "text", text: err }], isError: true };
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      const base64 = buffer.toString("base64");
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, format: "pdf", base64 }, null, 2),
          },
        ],
      };
    },
  );

  server.tool(
    "junto_health",
    "Check JUNTO stack health (Firecrawl + Browserless status)",
    {},
    async () => {
      const res = await juntoFetch("/health");
      const data = await res.json();
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        isError: !res.ok,
      };
    },
  );

  return server;
}
