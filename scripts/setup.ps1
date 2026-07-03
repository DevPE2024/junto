# Setup JUNTO stack (Windows dev — preparar arquivos)
$AppDir = Resolve-Path "$PSScriptRoot\.."
Set-Location $AppDir
Write-Host "==> JUNTO setup em $AppDir"

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Criado .env — edite com seus segredos"
}

if (-not (Test-Path "firecrawl-fork\.git")) {
    Write-Host "==> Clonando Firecrawl..."
    git clone --depth 1 https://github.com/firecrawl/firecrawl.git firecrawl-fork
}

if (-not (Test-Path "firecrawl-fork\.env")) {
    Copy-Item "firecrawl-fork\.env.example" "firecrawl-fork\.env"
}

Write-Host ""
Write-Host "No VPS (Linux), rode: bash scripts/setup.sh"
Write-Host "Depois: docker compose -f docker-compose.junto.yml up -d --build"
