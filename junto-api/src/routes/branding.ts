import { Hono } from "hono";
import { brandingUnified } from "../core/branding.js";
import { BrandingRequestSchema } from "../schemas/index.js";

export const brandingRoutes = new Hono();

brandingRoutes.post("/branding", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = BrandingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid request", details: parsed.error.flatten() }, 400);
  }

  try {
    const profile = await brandingUnified(parsed.data.url);
    return c.json({ success: true, data: profile });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Branding failed";
    return c.json({ success: false, error: message }, 502);
  }
});
