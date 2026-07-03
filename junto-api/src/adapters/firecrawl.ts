import { config } from "../config.js";

export interface ScrapeOptions {
  formats?: string[];
  waitFor?: number;
  onlyMainContent?: boolean;
  timeout?: number;
}

interface FirecrawlResponse {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
}

async function firecrawlPost(path: string, body: Record<string, unknown>, timeoutMs = 120000) {
  const res = await fetch(`${config.firecrawlUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const data = (await res.json()) as FirecrawlResponse;
  if (!res.ok || !data.success) {
    throw new Error(data.error ?? `Firecrawl ${path} failed: ${res.status}`);
  }
  return data;
}

export async function firecrawlScrape(url: string, options: ScrapeOptions = {}) {
  return firecrawlPost("/v2/scrape", {
    url,
    formats: options.formats ?? ["markdown"],
    waitFor: options.waitFor,
    onlyMainContent: options.onlyMainContent,
    timeout: options.timeout,
  });
}

export async function firecrawlCrawl(url: string, options: Record<string, unknown> = {}) {
  return firecrawlPost("/v2/crawl", {
    url,
    limit: options.limit ?? 10,
    scrapeOptions: options.scrapeOptions ?? { formats: ["markdown"] },
    ...options,
  });
}

export async function firecrawlMap(url: string, options: Record<string, unknown> = {}) {
  return firecrawlPost("/v2/map", {
    url,
    limit: options.limit ?? 100,
    ...options,
  });
}

export async function firecrawlHealth(): Promise<"ok" | "error"> {
  try {
    const res = await fetch(`${config.firecrawlUrl}/`, { signal: AbortSignal.timeout(5000) });
    return res.ok || res.status === 404 ? "ok" : "error";
  } catch {
    return "error";
  }
}
