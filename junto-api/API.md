# JUNTO API — Contrato REST

Base URL: `http://SEU-VPS:3080` (produção: `https://junto.seudominio.com`)

Autenticação: header `Authorization: Bearer <JUNTO_API_KEY>` em todos os endpoints exceto `GET /health`.

## Endpoints

### GET /health
Status dos motores (público).

**Resposta 200:**
```json
{
  "status": "ok",
  "firecrawl": "ok",
  "browserless": "ok",
  "timestamp": "2026-07-03T12:00:00.000Z"
}
```

### POST /scrape
Scrape de URL única. Firecrawl primeiro, fallback Browserless.

**Body:**
```json
{
  "url": "https://example.com",
  "formats": ["markdown"],
  "waitFor": 5000,
  "onlyMainContent": true,
  "proxy": false
}
```

**Resposta 200:**
```json
{
  "success": true,
  "data": { "markdown": "..." },
  "source": "firecrawl"
}
```

### POST /branding
Design system via Firecrawl + OpenRouter, fallback LLM.

**Body:** `{ "url": "https://www.anthropic.com" }`

### POST /crawl
Crawl de site (Firecrawl). Body: `{ "url": "...", "limit": 10 }`

### POST /map
Mapa de URLs (Firecrawl). Body: `{ "url": "...", "limit": 100 }`

### POST /browser
Automação Puppeteer via Browserless.

**Body:**
```json
{
  "url": "https://example.com",
  "actions": [
    { "type": "click", "selector": "button" },
    { "type": "screenshot", "fullPage": false }
  ],
  "timeout": 120000
}
```

### POST /screenshot
Retorna imagem PNG/JPEG/WebP (binary).

**Body:** `{ "url": "https://example.com", "type": "png", "fullPage": false }`

### POST /pdf
Retorna PDF (binary).

**Body:** `{ "url": "https://example.com", "format": "A4" }`

## Erros

| Código | Significado |
|--------|-------------|
| 401 | Sem Bearer ou chave inválida |
| 400 | Body inválido (zod) |
| 502 | Falha nos motores |
| 413 | Payload muito grande (/browser) |
