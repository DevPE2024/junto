import { Hono } from "hono";
import { scrapeUnified } from "../core/scrape.js";
import { ScrapeRequestSchema } from "../schemas/index.js";

export const scrapeRoutes = new Hono();

scrapeRoutes.post("/scrape", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ScrapeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid request", details: parsed.error.flatten() }, 400);
  }

  try {
    const result = await scrapeUnified(parsed.data);
    return c.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scrape failed";
    return c.json({ success: false, error: message }, 502);
  }
});
