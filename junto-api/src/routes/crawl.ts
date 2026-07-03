import { Hono } from "hono";
import { crawlUnified } from "../core/crawl.js";
import { CrawlRequestSchema } from "../schemas/index.js";

export const crawlRoutes = new Hono();

crawlRoutes.post("/crawl", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CrawlRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid request", details: parsed.error.flatten() }, 400);
  }

  try {
    const result = await crawlUnified(parsed.data.url, parsed.data.limit);
    return c.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Crawl failed";
    return c.json({ success: false, error: message }, 502);
  }
});
