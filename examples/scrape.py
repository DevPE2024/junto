#!/usr/bin/env python3
"""Exemplo: scrape via JUNTO REST API (Fase 7)"""
import os
import sys
import json

try:
    import httpx
except ImportError:
    print("pip install httpx")
    sys.exit(1)

API_URL = os.environ.get("JUNTO_API_URL", "http://localhost:3080")
API_KEY = os.environ.get("JUNTO_API_KEY", "")

def scrape(url: str):
    headers = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}
    r = httpx.post(
        f"{API_URL}/scrape",
        headers=headers,
        json={"url": url, "formats": ["markdown"]},
        timeout=120.0,
    )
    r.raise_for_status()
    return r.json()

if __name__ == "__main__":
    url = sys.argv[1] if len(sys.argv) > 1 else "https://example.com"
    result = scrape(url)
    print(json.dumps(result, indent=2, ensure_ascii=False))
