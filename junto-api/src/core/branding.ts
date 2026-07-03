import OpenAI from "openai";
import { config } from "../config.js";
import { firecrawlScrape } from "../adapters/firecrawl.js";
import { browserlessContent } from "../adapters/browserless.js";
import { isBlocked, isBlockedContent } from "../antibot/detect-block.js";
import { getProxyConfig } from "../antibot/proxy.js";
import { BrandingProfileSchema, type BrandingProfile } from "../schemas/index.js";

function getOpenAI(): OpenAI {
  return new OpenAI({
    apiKey: config.openaiApiKey,
    baseURL: config.openaiBaseUrl,
  });
}

const BRANDING_PROMPT = `Analyze this website HTML and extract a design system profile as JSON.
Return ONLY valid JSON with this structure:
{
  "colors": { "primary": "#hex", "secondary": "#hex", "accent": "#hex", "background": "#hex", "text": "#hex", "palette": ["#hex"] },
  "typography": { "headingFont": "font name", "bodyFont": "font name", "fontFamilies": ["..."], "fontSizes": { "h1": "...", "body": "..." } },
  "components": { "buttonStyle": "description", "borderRadius": "...", "shadows": "..." },
  "spacing": { "unit": "px/rem", "scale": ["4px", "8px", "16px"] },
  "logo": { "url": "...", "alt": "..." }
}`;

export async function extractBrandingFromHtml(html: string, url: string): Promise<BrandingProfile> {
  if (!config.openaiApiKey) {
    throw new Error("OPENAI_API_KEY required for branding LLM fallback");
  }

  const openai = getOpenAI();
  const truncated = html.slice(0, 50000);

  const completion = await openai.chat.completions.create({
    model: config.modelName,
    messages: [
      { role: "system", content: BRANDING_PROMPT },
      { role: "user", content: `URL: ${url}\n\nHTML:\n${truncated}` },
    ],
    response_format: { type: "json_object" },
    temperature: 0.2,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("LLM returned empty branding response");

  const parsed = JSON.parse(content);
  return BrandingProfileSchema.parse({
    ...parsed,
    meta: { url, extractedAt: new Date().toISOString(), source: "llm-fallback" },
  });
}

export async function brandingUnified(url: string): Promise<BrandingProfile & { raw?: unknown }> {
  // 1. Try Firecrawl branding format
  try {
    const result = await firecrawlScrape(url, { formats: ["branding"] });
    const data = result.data ?? {};
    if (data.branding) {
      const profile = BrandingProfileSchema.parse({
        ...(data.branding as object),
        meta: { url, extractedAt: new Date().toISOString(), source: "firecrawl" },
      });
      return { ...profile, raw: data.branding };
    }
  } catch (err) {
    if (!isBlocked(err)) {
      console.warn("Firecrawl branding failed, trying fallback:", err);
    }
  }

  // 2. Fallback: Browserless HTML → LLM
  let html: string;
  try {
    html = await browserlessContent(url, { waitFor: 5000 });
  } catch {
    const proxy = getProxyConfig();
    html = await browserlessContent(url, { waitFor: 5000, proxy });
  }

  if (isBlockedContent(html)) {
    throw new Error("Blocked content — cannot extract branding");
  }

  return extractBrandingFromHtml(html, url);
}
