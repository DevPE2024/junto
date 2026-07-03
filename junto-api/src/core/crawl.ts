import { firecrawlCrawl } from "../adapters/firecrawl.js";

export async function crawlUnified(url: string, limit = 10): Promise<unknown> {
  return firecrawlCrawl(url, { limit, scrapeOptions: { formats: ["markdown"] } });
}
