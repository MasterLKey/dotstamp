# start.ps1 — fetch secrets from Infisical, start db+redis in Docker, then run next dev
# Usage: .\start.ps1

$projectId = "239bdea3-115e-4ba5-a83a-fc5eae3ec99c"

function Get-Secret($name) {
  # --plain outputs just the value; 2>$null discards the update-available notice on stderr
  $val = (infisical secrets get $name --projectId=$projectId --plain 2>$null)
  if ($val) { return $val.Trim() } else { return "" }
}

Write-Host "Fetching secrets from Infisical..." -ForegroundColor Cyan

$env:POSTGRES_DB       = "qr_maker"
$env:POSTGRES_USER     = "qr_maker"
$env:POSTGRES_PASSWORD = Get-Secret "POSTGRES_PASSWORD"
# next dev connects to db on localhost (not the Docker service name)
$env:DATABASE_URL      = "postgresql://$($env:POSTGRES_USER):$($env:POSTGRES_PASSWORD)@localhost:5432/$($env:POSTGRES_DB)"

$env:CLERK_SECRET_KEY        = Get-Secret "CLERK_SECRET_KEY"
$env:INTERNAL_API_TOKEN      = Get-Secret "INTERNAL_API_TOKEN"
$env:STRIPE_SECRET_KEY       = Get-Secret "STRIPE_SECRET_KEY"
$env:STRIPE_WEBHOOK_SECRET   = Get-Secret "STRIPE_WEBHOOK_SECRET"
$env:R2_ACCESS_KEY_ID        = Get-Secret "R2_ACCESS_KEY_ID"
$env:R2_SECRET_ACCESS_KEY    = Get-Secret "R2_SECRET_ACCESS_KEY"
$env:R2_ENDPOINT             = Get-Secret "R2_ENDPOINT"
$env:R2_BUCKET               = Get-Secret "R2_BUCKET"
$env:RESEND_API_KEY          = Get-Secret "RESEND_API_KEY"

Write-Host "Starting database and Redis..." -ForegroundColor Cyan
docker compose up -d db redis

Write-Host "Starting Next.js dev server..." -ForegroundColor Cyan
Write-Host "App will be available at http://localhost:3000" -ForegroundColor Green
npx next dev
