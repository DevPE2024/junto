export const config = {
  port: parseInt(process.env.PORT ?? "3080", 10),
  apiKey: process.env.JUNTO_API_KEY ?? "",
  firecrawlUrl: process.env.FIRECRAWL_URL ?? "http://localhost:3002",
  browserlessHttp: process.env.BROWSERLESS_HTTP ?? "http://localhost:3000",
  browserlessWs: process.env.BROWSERLESS_WS ?? "ws://localhost:3000",
  browserlessToken: process.env.BROWSERLESS_TOKEN ?? "",
  openaiApiKey: process.env.OPENAI_API_KEY ?? "",
  openaiBaseUrl: process.env.OPENAI_BASE_URL ?? "https://openrouter.ai/api/v1",
  modelName: process.env.MODEL_NAME ?? "openai/gpt-4o-mini",
  proxyServer: process.env.PROXY_SERVER,
  proxyUsername: process.env.PROXY_USERNAME,
  proxyPassword: process.env.PROXY_PASSWORD,
  sessionTimeoutMs: parseInt(process.env.SESSION_TIMEOUT_MS ?? "120000", 10),
  maxPayloadBytes: parseInt(process.env.MAX_PAYLOAD_BYTES ?? "1048576", 10),
} as const;

export function browserlessUrl(path: string, params?: Record<string, string>): string {
  const base = config.browserlessHttp.replace(/\/$/, "");
  const url = new URL(`${base}${path}`);
  url.searchParams.set("token", config.browserlessToken);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }
  }
  return url.toString();
}
