# Fase 4 — Anti-bot e proxy (opcional)
#
# Já implementado em junto-api/src/antibot/:
#   - detect-block.ts  → detecta 403, Cloudflare, captcha
#   - retry.ts         → 3 tentativas com backoff exponencial
#   - proxy.ts         → lê PROXY_SERVER do .env
#
# Encadeamento no /scrape:
#   Firecrawl → Browserless → Browserless+proxy → erro
#
# Para ativar proxy, descomente no .env:
#   PROXY_SERVER=http://proxy.exemplo.com:8080
#   PROXY_USERNAME=
#   PROXY_PASSWORD=
#
# Sem proxy pago, esta fase fica documentada e pulável.
