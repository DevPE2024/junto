import express, { type Request, type Response, type NextFunction } from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { config } from "./config.js";
import { createJuntoMcpServer } from "./tools.js";

function authMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!config.apiKey) {
    console.warn("JUNTO_API_KEY não definida — MCP auth desabilitada (só dev!)");
    return next();
  }

  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({
      jsonrpc: "2.0",
      error: { code: -32001, message: "Unauthorized: Bearer token required" },
      id: null,
    });
  }

  if (header.slice(7) !== config.apiKey) {
    return res.status(401).json({
      jsonrpc: "2.0",
      error: { code: -32001, message: "Unauthorized: Invalid API key" },
      id: null,
    });
  }

  next();
}

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    name: "junto-mcp",
    version: "2.0.0",
    mcp: "/mcp",
    tools: [
      "junto_scrape",
      "junto_branding",
      "junto_crawl",
      "junto_map",
      "junto_browser",
      "junto_screenshot",
      "junto_pdf",
      "junto_health",
    ],
  });
});

app.post("/mcp", authMiddleware, async (req: Request, res: Response) => {
  const server: McpServer = createJuntoMcpServer();
  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
    res.on("close", () => {
      transport.close();
      server.close();
    });
  } catch (error) {
    console.error("MCP error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: { code: -32603, message: "Internal server error" },
        id: null,
      });
    }
  }
});

app.get("/mcp", authMiddleware, async (req: Request, res: Response) => {
  res.status(405).json({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed. Use POST for MCP." },
    id: null,
  });
});

app.listen(config.port, () => {
  console.log(`junto-mcp listening on :${config.port}`);
  console.log(`  → junto-api: ${config.apiUrl}`);
});
