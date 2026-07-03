import { Hono } from "hono";
import { checkHealth } from "../core/health.js";

export const healthRoutes = new Hono();

healthRoutes.get("/health", async (c) => {
  const health = await checkHealth();
  const status = health.status === "error" ? 503 : 200;
  return c.json(health, status);
});
