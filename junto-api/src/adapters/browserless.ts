import { browserlessUrl, config } from "../config.js";
import { getProxyConfig, proxyUrl, type ProxyConfig } from "../antibot/proxy.js";

export interface ContentOptions {
  waitFor?: number;
  proxy?: ProxyConfig;
}

export async function browserlessContent(url: string, options: ContentOptions = {}): Promise<string> {
  const body: Record<string, unknown> = { url };
  if (options.waitFor) body.gotoOptions = { waitUntil: "networkidle2", timeout: options.waitFor };

  const proxy = getProxyConfig(options.proxy);
  const proxyStr = proxyUrl(proxy);
  if (proxyStr) {
    body.options = { ...(body.options as object), args: [`--proxy-server=${proxyStr}`] };
  }

  const res = await fetch(browserlessUrl("/content"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(config.sessionTimeoutMs),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Browserless content failed: ${res.status} ${text}`);
  }

  return res.text();
}

export interface ScreenshotOptions {
  url: string;
  type?: "png" | "jpeg" | "webp";
  fullPage?: boolean;
  viewport?: { width: number; height: number };
}

export async function browserlessScreenshot(options: ScreenshotOptions): Promise<Buffer> {
  const body = {
    url: options.url,
    options: {
      type: options.type ?? "png",
      fullPage: options.fullPage ?? false,
      ...(options.viewport ? { defaultViewport: options.viewport } : {}),
    },
  };

  const res = await fetch(browserlessUrl("/screenshot"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(config.sessionTimeoutMs),
  });

  if (!res.ok) {
    throw new Error(`Browserless screenshot failed: ${res.status}`);
  }

  return Buffer.from(await res.arrayBuffer());
}

export interface PdfOptions {
  url: string;
  format?: string;
  printBackground?: boolean;
}

export async function browserlessPdf(options: PdfOptions): Promise<Buffer> {
  const body = {
    url: options.url,
    options: {
      format: options.format ?? "A4",
      printBackground: options.printBackground ?? true,
    },
  };

  const res = await fetch(browserlessUrl("/pdf"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(config.sessionTimeoutMs),
  });

  if (!res.ok) {
    throw new Error(`Browserless pdf failed: ${res.status}`);
  }

  return Buffer.from(await res.arrayBuffer());
}

export async function browserlessHealth(): Promise<"ok" | "error"> {
  try {
    const res = await fetch(browserlessUrl("/pressure"), {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return "error";
    const data = (await res.json()) as { isAvailable?: boolean };
    return data.isAvailable !== false ? "ok" : "error";
  } catch {
    return "error";
  }
}

export function getBrowserlessWs(): string {
  return config.browserlessWs;
}
