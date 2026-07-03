# Fase 8 opcional — delegar Playwright do Firecrawl ao Browserless
# Aplicar manualmente se quiser fundir os motores.
#
# No firecrawl-fork/apps/playwright-service-ts, quando BROWSERLESS_WS estiver
# definido, conectar via CDP em vez de launch local:
#
#   const ws = process.env.BROWSERLESS_WS;
#   if (ws) {
#     browser = await chromium.connectOverCDP(ws);
#   } else {
#     browser = await chromium.launch();
#   }
#
# No docker-compose.junto.yml (firecrawl playwright-service):
#   BROWSERLESS_WS: ws://browserless:3000?token=${BROWSERLESS_TOKEN}
#
# Alternativa local LLM: Ollama no VPS
#   OLLAMA_BASE_URL=http://host.docker.internal:11434/api
#   MODEL_NAME=llama3.2
