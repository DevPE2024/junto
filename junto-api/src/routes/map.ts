import { Hono } from "hono";
import { mapUnified } from "../core/map.js";
import { MapRequestSchema } from "../schemas/index.js";

export const mapRoutes = new Hono();

mapRoutes.post("/map", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = MapRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid request", details: parsed.error.flatten() }, 400);
  }

  try {
    const result = await mapUnified(parsed.data.url, parsed.data.limit);
    return c.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Map failed";
    return c.json({ success: false, error: message }, 502);
  }
});
