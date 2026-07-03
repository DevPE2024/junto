import { Hono } from "hono";
import { browserlessScreenshot } from "../adapters/browserless.js";
import { ScreenshotRequestSchema } from "../schemas/index.js";

export const screenshotRoutes = new Hono();

screenshotRoutes.post("/screenshot", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ScreenshotRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid request", details: parsed.error.flatten() }, 400);
  }

  try {
    const buffer = await browserlessScreenshot(parsed.data);
    const type = parsed.data.type ?? "png";
    const mime = type === "jpeg" ? "image/jpeg" : type === "webp" ? "image/webp" : "image/png";
    return new Response(new Uint8Array(buffer), {
      headers: { "Content-Type": mime, "Content-Disposition": `inline; filename="screenshot.${type}"` },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Screenshot failed";
    return c.json({ success: false, error: message }, 502);
  }
});
