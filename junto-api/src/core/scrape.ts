import { firecrawlScrape, type ScrapeOptions } from "../adapters/firecrawl.js";
import { browserlessContent } from "../adapters/browserless.js";
import { isBlocked, isBlockedContent } from "../antibot/detect-block.js";
import { withRetry } from "../antibot/retry.js";
import { getProxyConfig } from "../antibot/proxy.js";
import { htmlToMarkdown } from "../utils/markdown.js";

export interface ScrapeInput {
  url: string;
  formats?: string[];
  waitFor?: number;
  onlyMainContent?: boolean;
  proxy?: boolean;
}

export interface ScrapeResult {
  success: boolean;
  data: Record<string, unknown>;
  source: "firecrawl" | "browserless" | "browserless-proxy";
}

export async function scrapeUnified(input: ScrapeInput): Promise<ScrapeResult> {
  const formats = input.formats ?? ["markdown"];
  const options: ScrapeOptions = {
    formats,
    waitFor: input.waitFor,
    onlyMainContent: input.onlyMainContent,
  };

  // Branding/json → Firecrawl only at scrape level (use /branding endpoint)
  if (formats.includes("branding")) {
    return scrapeUnified({ ...input, formats: ["markdown"] });
  }

  try {
    const result = await withRetry(() => firecrawlScrape(input.url, options));
    return {
      success: true,
      data: result.data ?? {},
      source: "firecrawl",
    };
  } catch (err) {
    if (!isBlocked(err)) throw err;
  }

  // Fallback: Browserless
  try {
    const html = await browserlessContent(input.url, { waitFor: input.waitFor ?? 5000 });
    if (isBlockedContent(html)) throw new Error("Blocked content detected");

    const data: Record<string, unknown> = {};
    if (formats.includes("markdown")) data.markdown = htmlToMarkdown(html);
    if (formats.includes("html")) data.html = html;
    if (formats.includes("rawHtml")) data.rawHtml = html;

    return { success: true, data, source: "browserless" };
  } catch (err) {
    if (!isBlocked(err) && !input.proxy) throw err;
  }

  // Fallback with proxy (Fase 4)
  const proxyConfig = getProxyConfig();
  if (proxyConfig?.server || input.proxy) {
    const html = await browserlessContent(input.url, {
      waitFor: input.waitFor ?? 5000,
      proxy: proxyConfig,
    });
    const data: Record<string, unknown> = {};
    if (formats.includes("markdown")) data.markdown = htmlToMarkdown(html);
    if (formats.includes("html")) data.html = html;
    if (formats.includes("rawHtml")) data.rawHtml = html;
    return { success: true, data, source: "browserless-proxy" };
  }

  throw new Error("Scrape failed: blocked and no proxy configured");
}
