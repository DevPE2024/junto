import type { Context, Next } from "hono";
import { config } from "../config.js";

export async function authMiddleware(c: Context, next: Next) {
  if (!config.apiKey) {
    console.warn("JUNTO_API_KEY não definida — auth desabilitada (só dev!)");
    return next();
  }

  const header = c.req.header("Authorization");
  if (!header?.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized", message: "Bearer token required" }, 401);
  }

  const token = header.slice(7);
  if (token !== config.apiKey) {
    return c.json({ error: "Unauthorized", message: "Invalid API key" }, 401);
  }

  return next();
}
