# JUNTO — Backend Universal de Scraping

API REST (`:3080`) + MCP HTTP/SSE (`:3081`) unificando **Firecrawl** e **Browserless**.

## Estrutura

```
App/
├── docker-compose.junto.yml   # Stack completa
├── .env.example               # Template de variáveis (copiar para .env)
├── firecrawl-fork/            # git clone do Firecrawl
├── junto-api/                 # Gateway REST
├── junto-mcp/                 # Servidor MCP
├── examples/                  # Clientes de exemplo
├── nginx/                     # Config produção (Fase 9)
└── scripts/setup.sh           # Setup no VPS
```

## Deploy rápido (VPS Linux)

```bash
cd /opt/junto   # ou copie C:\FRY\App para o VPS
bash scripts/setup.sh
# Edite .env e firecrawl-fork/.env (OPENAI_API_KEY OpenRouter)
docker compose -f docker-compose.junto.yml up -d --build
```

## Testes (checkpoints)

```bash
export JUNTO_API_KEY=sua_chave
export BROWSERLESS_TOKEN=seu_token

# Health
curl http://localhost:3080/health -H "Authorization: Bearer $JUNTO_API_KEY"

# Scrape
curl -X POST http://localhost:3080/scrape \
  -H "Authorization: Bearer $JUNTO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","formats":["markdown"]}'

# Branding
curl -X POST http://localhost:3080/branding \
  -H "Authorization: Bearer $JUNTO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.anthropic.com"}'

# MCP initialize
curl -i http://localhost:3081/mcp \
  -H "Authorization: Bearer $JUNTO_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1.0"}}}'
```

## Integrações

### 1. Qualquer app (REST)

Ver `junto-api/API.md` e `examples/scrape.{py,js,sh}`.

### 2. Cursor / Claude (MCP)

`~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "junto": {
      "url": "http://SEU-VPS:3081/mcp",
      "headers": { "Authorization": "Bearer SEU_JUNTO_API_KEY" }
    }
  }
}
```

Produção com TLS: `"url": "https://junto.seudominio.com/mcp"`

### 3. CRONOS (Next.js)

```env
SCRAPER_API_URL=http://SEU-VPS:3080
SCRAPER_API_KEY=<JUNTO_API_KEY>
```

Cliente em `integrations/cronos/junto.ts`.

### 4. n8n / Zapier / Make

HTTP Request node → `POST http://SEU-VPS:3080/scrape` com header `Authorization: Bearer ...`

## Variáveis principais

| Variável | Uso |
|----------|-----|
| `JUNTO_API_KEY` | Auth REST + MCP |
| `BROWSERLESS_TOKEN` | Browserless interno |
| `OPENAI_API_KEY` | OpenRouter (branding) |
| `OPENAI_BASE_URL` | `https://openrouter.ai/api/v1` |

## Produção (Fase 9)

- NGINX + certbot: `nginx/junto.conf`
- Firewall: só 22 + 443
- Remover `ports` de 3000/3002 no compose

## Licenças

Uso pessoal: Firecrawl AGPL-3.0, Browserless SSPL-1.0. Código junto-api/junto-mcp é seu.
