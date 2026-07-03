import puppeteer from "puppeteer-core";
import { config } from "../config.js";
import { getBrowserlessWs } from "../adapters/browserless.js";
import type { BrowserAction } from "../schemas/index.js";

export interface BrowserResult {
  success: boolean;
  html?: string;
  screenshot?: string;
  evaluateResult?: unknown;
  url: string;
}

export async function runBrowserActions(
  url: string,
  actions: BrowserAction[],
  timeoutMs?: number,
): Promise<BrowserResult> {
  const timeout = timeoutMs ?? config.sessionTimeoutMs;
  const browser = await puppeteer.connect({
    browserWSEndpoint: getBrowserlessWs(),
  });

  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(timeout);
    await page.goto(url, { waitUntil: "networkidle2", timeout });

    let screenshot: string | undefined;
    let evaluateResult: unknown;

    for (const action of actions) {
      switch (action.type) {
        case "click":
          await page.click(action.selector);
          break;
        case "type":
          await page.type(action.selector, action.text);
          break;
        case "wait":
          await new Promise((r) => setTimeout(r, action.ms));
          break;
        case "scroll":
          await page.evaluate((y) => window.scrollBy(0, y ?? 500), action.y);
          break;
        case "screenshot": {
          const buf = await page.screenshot({
            encoding: "base64",
            fullPage: action.fullPage ?? false,
          });
          screenshot = buf as string;
          break;
        }
        case "evaluate":
          evaluateResult = await page.evaluate(action.script);
          break;
      }
    }

    const html = await page.content();
    return { success: true, html, screenshot, evaluateResult, url };
  } finally {
    await browser.disconnect();
  }
}
