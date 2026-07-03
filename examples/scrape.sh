#!/usr/bin/env bash
# Exemplo: scrape via curl (Fase 7)
set -euo pipefail

API_URL="${JUNTO_API_URL:-http://localhost:3080}"
API_KEY="${JUNTO_API_KEY:?Defina JUNTO_API_KEY}"
URL="${1:-https://example.com}"

curl -s -X POST "$API_URL/scrape" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d "{\"url\":\"$URL\",\"formats\":[\"markdown\"]}"
