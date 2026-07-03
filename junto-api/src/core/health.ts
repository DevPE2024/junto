import { firecrawlHealth } from "../adapters/firecrawl.js";
import { browserlessHealth } from "../adapters/browserless.js";

export interface HealthStatus {
  status: "ok" | "degraded" | "error";
  firecrawl: "ok" | "error";
  browserless: "ok" | "error";
  timestamp: string;
}

export async function checkHealth(): Promise<HealthStatus> {
  const [firecrawl, browserless] = await Promise.all([firecrawlHealth(), browserlessHealth()]);

  const allOk = firecrawl === "ok" && browserless === "ok";
  const allDown = firecrawl === "error" && browserless === "error";

  return {
    status: allOk ? "ok" : allDown ? "error" : "degraded",
    firecrawl,
    browserless,
    timestamp: new Date().toISOString(),
  };
}
