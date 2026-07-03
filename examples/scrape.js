/**
 * Exemplo: scrape via Node fetch (Fase 7)
 * node examples/scrape.js https://example.com
 */
const API_URL = process.env.JUNTO_API_URL ?? "http://localhost:3080";
const API_KEY = process.env.JUNTO_API_KEY ?? "";

const url = process.argv[2] ?? "https://example.com";

const res = await fetch(`${API_URL}/scrape`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ url, formats: ["markdown"] }),
});

const data = await res.json();
console.log(JSON.stringify(data, null, 2));
