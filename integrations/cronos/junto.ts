/**
 * Cliente JUNTO para CRONOS (Fase 7)
 * Copiar para C:\CRONOS\src\lib\scraping\junto.ts
 */

const API_URL = process.env.SCRAPER_API_URL ?? process.env.JUNTO_API_URL ?? "http://localhost:3080";
const API_KEY = process.env.SCRAPER_API_KEY ?? process.env.JUNTO_API_KEY ?? "";

async function juntoRequest<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`JUNTO ${path} failed (${res.status}): ${err}`);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return res.json() as Promise<T>;
  }
  return res.arrayBuffer() as Promise<T>;
}

export async function juntoScrape(url: string, formats: string[] = ["markdown"]) {
  return juntoRequest<{ success: boolean; data: Record<string, unknown> }>("/scrape", {
    url,
    formats,
  });
}

export async function juntoBranding(url: string) {
  return juntoRequest<{ success: boolean; data: unknown }>("/branding", { url });
}

export async function juntoHealth() {
  return juntoRequest<{ status: string; firecrawl: string; browserless: string }>("/health");
}

export async function juntoScreenshot(url: string): Promise<ArrayBuffer> {
  return juntoRequest<ArrayBuffer>("/screenshot", { url });
}
