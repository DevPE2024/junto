import TurndownService from "turndown";
import * as cheerio from "cheerio";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

export function htmlToMarkdown(html: string): string {
  const $ = cheerio.load(html);
  $("script, style, noscript, iframe").remove();
  const main =
    $("main").html() ??
    $("article").html() ??
    $('[role="main"]').html() ??
    $("body").html() ??
    html;
  return turndown.turndown(main);
}

export function extractTitle(html: string): string | undefined {
  const $ = cheerio.load(html);
  return $("title").first().text().trim() || undefined;
}
