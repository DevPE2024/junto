import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { config } from "./config.js";
import { authMiddleware } from "./middleware/auth.js";
import { healthRoutes } from "./routes/health.js";
import { scrapeRoutes } from "./routes/scrape.js";
import { brandingRoutes } from "./routes/branding.js";
import { browserRoutes } from "./routes/browser.js";
import { screenshotRoutes } from "./routes/screenshot.js";
import { pdfRoutes } from "./routes/pdf.js";
import { crawlRoutes } from "./routes/crawl.js";
import { mapRoutes } from "./routes/map.js";

const app = new Hono();

app.use("*", cors());
app.get("/", (c) =>
  c.json({
    name: "junto-api",
    version: "2.0.0",
    description: "Backend universal de scraping — Firecrawl + Browserless",
    endpoints: [
      "GET /health",
      "POST /scrape",
      "POST /branding",
      "POST /crawl",
      "POST /map",
      "POST /browser",
      "POST /screenshot",
      "POST /pdf",
    ],
  }),
);

// Health is public for load balancers; still accepts auth
app.route("/", healthRoutes);

// Protected routes
const api = new Hono();
api.use("*", authMiddleware);
api.route("/", scrapeRoutes);
api.route("/", brandingRoutes);
api.route("/", browserRoutes);
api.route("/", screenshotRoutes);
api.route("/", pdfRoutes);
api.route("/", crawlRoutes);
api.route("/", mapRoutes);
app.route("/", api);

console.log(`junto-api listening on :${config.port}`);
serve({ fetch: app.fetch, port: config.port });
