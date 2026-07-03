#!/usr/bin/env bash
# Setup JUNTO stack no VPS (Linux)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(dirname "$SCRIPT_DIR")"
cd "$APP_DIR"

echo "==> JUNTO setup em $APP_DIR"

# Docker
if ! command -v docker &>/dev/null; then
  echo "ERRO: Docker não encontrado. Instale Docker >= 24.x"
  exit 1
fi
docker run --rm hello-world

# .env
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Criado .env — edite com seus segredos antes de subir!"
fi

# Firecrawl fork
if [ ! -d firecrawl-fork/.git ]; then
  echo "==> Clonando Firecrawl..."
  git clone --depth 1 https://github.com/firecrawl/firecrawl.git firecrawl-fork
fi
if [ ! -f firecrawl-fork/.env ]; then
  cp firecrawl-fork/.env.example firecrawl-fork/.env
  echo "Criado firecrawl-fork/.env — configure OPENAI_API_KEY"
fi

# Gerar tokens se placeholders
if grep -q "troque_por_token_forte" .env 2>/dev/null; then
  BT=$(openssl rand -hex 24)
  JK=$(openssl rand -hex 32)
  sed -i "s/BROWSERLESS_TOKEN=troque_por_token_forte/BROWSERLESS_TOKEN=$BT/" .env
  sed -i "s/JUNTO_API_KEY=troque_por_chave_forte/JUNTO_API_KEY=$JK/" .env
  echo "Tokens gerados: BROWSERLESS_TOKEN e JUNTO_API_KEY"
fi

echo ""
echo "Próximo passo:"
echo "  1. Edite .env e firecrawl-fork/.env (OPENAI_API_KEY OpenRouter)"
echo "  2. docker compose -f docker-compose.junto.yml up -d --build"
echo "  3. Teste: curl http://localhost:3080/health -H \"Authorization: Bearer \$JUNTO_API_KEY\""
