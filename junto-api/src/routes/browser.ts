import { Hono } from "hono";
import { runBrowserActions } from "../core/browser.js";
import { BrowserRequestSchema } from "../schemas/index.js";
import { config } from "../config.js";

export const browserRoutes = new Hono();

browserRoutes.post("/browser", async (c) => {
  const raw = await c.req.text();
  if (raw.length > config.maxPayloadBytes) {
    return c.json({ error: "Payload too large" }, 413);
  }

  const body = JSON.parse(raw);
  const parsed = BrowserRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid request", details: parsed.error.flatten() }, 400);
  }

  try {
    const result = await runBrowserActions(
      parsed.data.url,
      parsed.data.actions,
      parsed.data.timeout,
    );
    return c.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Browser automation failed";
    return c.json({ success: false, error: message }, 502);
  }
});
