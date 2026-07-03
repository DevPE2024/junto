/**
 * Exemplo de API Route CRONOS (Fase 7)
 * Copiar/adaptar para C:\CRONOS\src\app\api\scrape\route.ts
 */
import { NextRequest, NextResponse } from "next/server";
import { juntoScrape } from "@/lib/scraping/junto";

export async function POST(req: NextRequest) {
  const { url, formats } = await req.json();
  if (!url) {
    return NextResponse.json({ error: "url required" }, { status: 400 });
  }

  try {
    const result = await juntoScrape(url, formats ?? ["markdown"]);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scrape failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
