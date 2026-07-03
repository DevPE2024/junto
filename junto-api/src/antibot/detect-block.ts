export function isBlocked(error: unknown): boolean {
  if (!error) return false;

  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();

  const blockedPatterns = [
    "403",
    "forbidden",
    "captcha",
    "cloudflare",
    "datadome",
    "perimeterx",
    "access denied",
    "blocked",
    "bot detection",
    "challenge",
    "rate limit",
    "429",
  ];

  if (blockedPatterns.some((p) => lower.includes(p))) return true;

  if (typeof error === "object" && error !== null) {
    const e = error as Record<string, unknown>;
    const status = e.status ?? e.statusCode ?? (e.response as Record<string, unknown>)?.status;
    if (status === 403 || status === 429) return true;
  }

  return false;
}

export function isBlockedContent(html: string): boolean {
  const lower = html.toLowerCase();
  const signals = [
    "cf-browser-verification",
    "challenge-platform",
    "datadome",
    "perimeterx",
    "access denied",
    "please enable javascript",
    "checking your browser",
    "just a moment",
    "captcha",
  ];
  return signals.some((s) => lower.includes(s));
}
