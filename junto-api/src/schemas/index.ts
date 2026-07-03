import { z } from "zod";

export const BrandingProfileSchema = z.object({
  colors: z
    .object({
      primary: z.string().optional(),
      secondary: z.string().optional(),
      accent: z.string().optional(),
      background: z.string().optional(),
      text: z.string().optional(),
      palette: z.array(z.string()).optional(),
    })
    .optional(),
  typography: z
    .object({
      headingFont: z.string().optional(),
      bodyFont: z.string().optional(),
      fontFamilies: z.array(z.string()).optional(),
      fontSizes: z.record(z.string()).optional(),
    })
    .optional(),
  components: z
    .object({
      buttonStyle: z.string().optional(),
      borderRadius: z.string().optional(),
      shadows: z.string().optional(),
    })
    .optional(),
  spacing: z
    .object({
      unit: z.string().optional(),
      scale: z.array(z.string()).optional(),
    })
    .optional(),
  logo: z
    .object({
      url: z.string().optional(),
      alt: z.string().optional(),
    })
    .optional(),
  meta: z
    .object({
      url: z.string(),
      extractedAt: z.string(),
      source: z.enum(["firecrawl", "llm-fallback"]),
    }),
});

export type BrandingProfile = z.infer<typeof BrandingProfileSchema>;

export const ScrapeRequestSchema = z.object({
  url: z.string().url(),
  formats: z.array(z.enum(["markdown", "html", "rawHtml", "branding", "links"])).optional(),
  waitFor: z.number().int().positive().optional(),
  onlyMainContent: z.boolean().optional(),
  proxy: z.boolean().optional(),
});

export const BrandingRequestSchema = z.object({
  url: z.string().url(),
});

export const BrowserActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("click"), selector: z.string() }),
  z.object({ type: z.literal("type"), selector: z.string(), text: z.string() }),
  z.object({ type: z.literal("wait"), ms: z.number().int().positive() }),
  z.object({ type: z.literal("scroll"), y: z.number().optional() }),
  z.object({ type: z.literal("screenshot"), fullPage: z.boolean().optional() }),
  z.object({ type: z.literal("evaluate"), script: z.string() }),
]);

export const BrowserRequestSchema = z.object({
  url: z.string().url(),
  actions: z.array(BrowserActionSchema).max(50),
  timeout: z.number().int().positive().optional(),
});

export const ScreenshotRequestSchema = z.object({
  url: z.string().url(),
  type: z.enum(["png", "jpeg", "webp"]).optional(),
  fullPage: z.boolean().optional(),
});

export const PdfRequestSchema = z.object({
  url: z.string().url(),
  format: z.string().optional(),
});

export const CrawlRequestSchema = z.object({
  url: z.string().url(),
  limit: z.number().int().positive().max(100).optional(),
});

export const MapRequestSchema = z.object({
  url: z.string().url(),
  limit: z.number().int().positive().max(500).optional(),
});

export type BrowserAction = z.infer<typeof BrowserActionSchema>;
