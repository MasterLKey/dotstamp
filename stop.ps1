# stop.ps1 — stop Docker Compose services
# Usage: .\stop.ps1 [-v] (add -v to also wipe volumes)
param([switch]$v)

if ($v) {
    Write-Host "Stopping services and wiping volumes..." -ForegroundColor Yellow
    docker compose down -v
} else {
    Write-Host "Stopping services (data preserved)..." -ForegroundColor Yellow
    docker compose down
}
