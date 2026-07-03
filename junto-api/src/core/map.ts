import { firecrawlMap } from "../adapters/firecrawl.js";

export async function mapUnified(url: string, limit = 100): Promise<unknown> {
  return firecrawlMap(url, { limit });
}
