# start.ps1 — inject Infisical secrets and start Docker Compose
# Usage: .\start.ps1

$projectId = "REPLACE_WITH_INFISICAL_PROJECT_ID"

Write-Host "Fetching secrets from Infisical..." -ForegroundColor Cyan

$env:POSTGRES_DB       = "qr_maker"
$env:POSTGRES_USER     = "qr_maker"
$env:POSTGRES_PASSWORD = (infisical secrets get POSTGRES_PASSWORD --projectId=$projectId --plain --silent 2>$null).Trim()
$env:DATABASE_URL      = "postgresql://$($env:POSTGRES_USER):$($env:POSTGRES_PASSWORD)@db:5432/$($env:POSTGRES_DB)"

$env:CLERK_SECRET_KEY        = (infisical secrets get CLERK_SECRET_KEY --projectId=$projectId --plain --silent 2>$null).Trim()
$env:STRIPE_SECRET_KEY       = (infisical secrets get STRIPE_SECRET_KEY --projectId=$projectId --plain --silent 2>$null).Trim()
$env:STRIPE_WEBHOOK_SECRET   = (infisical secrets get STRIPE_WEBHOOK_SECRET --projectId=$projectId --plain --silent 2>$null).Trim()
$env:R2_ACCESS_KEY_ID        = (infisical secrets get R2_ACCESS_KEY_ID --projectId=$projectId --plain --silent 2>$null).Trim()
$env:R2_SECRET_ACCESS_KEY    = (infisical secrets get R2_SECRET_ACCESS_KEY --projectId=$projectId --plain --silent 2>$null).Trim()
$env:R2_ENDPOINT             = (infisical secrets get R2_ENDPOINT --projectId=$projectId --plain --silent 2>$null).Trim()
$env:R2_BUCKET               = (infisical secrets get R2_BUCKET --projectId=$projectId --plain --silent 2>$null).Trim()
$env:RESEND_API_KEY          = (infisical secrets get RESEND_API_KEY --projectId=$projectId --plain --silent 2>$null).Trim()

Write-Host "Starting services..." -ForegroundColor Cyan
docker compose up -d --build

Write-Host "Done. App running at http://localhost:3000" -ForegroundColor Green
