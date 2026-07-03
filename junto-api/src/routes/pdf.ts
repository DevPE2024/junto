import { Hono } from "hono";
import { browserlessPdf } from "../adapters/browserless.js";
import { PdfRequestSchema } from "../schemas/index.js";

export const pdfRoutes = new Hono();

pdfRoutes.post("/pdf", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = PdfRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid request", details: parsed.error.flatten() }, 400);
  }

  try {
    const buffer = await browserlessPdf(parsed.data);
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="page.pdf"',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "PDF failed";
    return c.json({ success: false, error: message }, 502);
  }
});
