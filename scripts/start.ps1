$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$Root = Split-Path -Parent $PSScriptRoot
$Backend = Join-Path $Root 'backend'
$EnvFile = Join-Path $Root '.env'
Set-Location $Root
$Host.UI.RawUI.WindowTitle = 'Stargem'

$Services = @(
    @{ Name = 'auth'; Port = 8081; Title = 'Stargem: auth (ссылка входа появится здесь)' },
    @{ Name = 'market'; Port = 8082; Title = 'Stargem: market' },
    @{ Name = 'ai-gateway'; Port = 8083; Title = 'Stargem: ai-gateway' }
)

function Write-Step([string]$Text) { Write-Host "`n>> $Text" -ForegroundColor Cyan }
function Write-Ok([string]$Text) { Write-Host "   OK  $Text" -ForegroundColor Green }
function Write-Note([string]$Text) { Write-Host "   !   $Text" -ForegroundColor Yellow }

function Stop-Start([string]$Text) {
    Write-Host "`n   ОШИБКА: $Text" -ForegroundColor Red
    Read-Host "`nНажмите Enter, чтобы закрыть"
    exit 1
}

function Assert-Tool([string]$Command, [string]$Hint) {
    if (-not (Get-Command $Command -ErrorAction SilentlyContinue)) { Stop-Start "не найден $Command. $Hint" }
    Write-Ok $Command
}

function New-Secret([int]$Bytes) {
    $buffer = New-Object byte[] $Bytes
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($buffer)
    -join ($buffer | ForEach-Object { $_.ToString('x2') })
}

function Read-EnvFile {
    $values = @{}
    foreach ($line in [IO.File]::ReadAllLines($EnvFile)) {
        if ($line -match '^\s*([A-Z0-9_]+)\s*=\s*(.*)$') { $values[$Matches[1]] = $Matches[2].Trim() }
    }
    $values
}

function Set-EnvValue([string]$Key, [string]$Value) {
    $lines = [IO.File]::ReadAllLines($EnvFile) | ForEach-Object { if ($_ -match "^\s*$Key\s*=") { "$Key=$Value" } else { $_ } }
    [IO.File]::WriteAllLines($EnvFile, [string[]]$lines, (New-Object Text.UTF8Encoding $false))
}

function Test-Health([int]$Port) {
    try { (Invoke-WebRequest "http://127.0.0.1:$Port/health" -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200 } catch { $false }
}

function Test-Docker {
    & docker info *> $null
    $LASTEXITCODE -eq 0
}

function Start-DockerDesktop {
    $candidates = @(
        "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe",
        "$env:LOCALAPPDATA\Programs\DockerDesktop\Docker Desktop.exe"
    )
    $exe = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $exe) { Stop-Start 'Docker не запущен. Запустите Docker Desktop и повторите.' }
    Write-Note 'Docker не запущен, открываю Docker Desktop...'
    Start-Process $exe
    for ($i = 0; $i -lt 90; $i++) {
        Start-Sleep -Seconds 2
        if (Test-Docker) { return }
    }
    Stop-Start 'Docker Desktop не запустился за 3 минуты.'
}

Write-Host ''
Write-Host '   S T A R G E M' -ForegroundColor White
Write-Host '   ИИ-агент для разработки + маркетплейс токенов' -ForegroundColor DarkGray

Write-Step 'Проверяю инструменты'
Assert-Tool 'docker' 'Установите Docker Desktop: https://www.docker.com/products/docker-desktop'
Assert-Tool 'cargo' 'Установите Rust: https://rustup.rs'
Assert-Tool 'node' 'Установите Node.js 22+: https://nodejs.org'
Assert-Tool 'pnpm' 'Выполните: corepack enable pnpm  (или npm i -g pnpm)'

Write-Step 'Готовлю .env'
if (-not (Test-Path $EnvFile)) {
    Copy-Item (Join-Path $Root '.env.example') $EnvFile -ErrorAction Stop
    Write-Ok '.env создан из .env.example'
}
$envValues = Read-EnvFile
if (-not $envValues['JWT_SECRET']) { Set-EnvValue 'JWT_SECRET' (New-Secret 32); Write-Ok 'JWT_SECRET сгенерирован' }
if (-not $envValues['SERVICE_API_KEY']) { Set-EnvValue 'SERVICE_API_KEY' (New-Secret 16); Write-Ok 'SERVICE_API_KEY сгенерирован' }
$envValues = Read-EnvFile
if ($envValues['NVIDIA_API_KEY']) {
    Write-Ok 'NVIDIA_API_KEY задан'
} else {
    Write-Note 'NVIDIA_API_KEY пуст: агент не сможет отвечать.'
    Write-Note 'Получите ключ на https://build.nvidia.com (Get API Key) и впишите его в .env.'
}
$pgUser = if ($envValues['POSTGRES_USER']) { $envValues['POSTGRES_USER'] } else { 'stargem' }
$pgPort = if ($envValues['POSTGRES_PORT']) { [int]$envValues['POSTGRES_PORT'] } else { 5433 }

Write-Step 'Запускаю PostgreSQL 17'
$foreignPostgres = Get-NetTCPConnection -LocalPort $pgPort -State Listen -ErrorAction SilentlyContinue |
    Where-Object { (Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue).ProcessName -eq 'postgres' }
if ($foreignPostgres) {
    Stop-Start "порт $pgPort занят локальным PostgreSQL. Задайте другой POSTGRES_PORT и порт в *_DATABASE_URL в .env."
}
if (-not (Test-Docker)) { Start-DockerDesktop }
& docker compose up -d postgres
if ($LASTEXITCODE -ne 0) { Stop-Start "docker compose не смог поднять postgres (порт $pgPort занят?)." }
$ready = $false
for ($i = 0; $i -lt 60; $i++) {
    & docker compose exec -T postgres pg_isready -U $pgUser *> $null
    if ($LASTEXITCODE -eq 0) { $ready = $true; break }
    Start-Sleep -Seconds 1
}
if (-not $ready) { Stop-Start 'PostgreSQL не ответил за минуту.' }
Write-Ok 'PostgreSQL готов'

Write-Step 'Ставлю JS-зависимости'
& pnpm install
if ($LASTEXITCODE -ne 0) { Stop-Start 'pnpm install завершился с ошибкой.' }
Write-Ok 'зависимости установлены'

$pending = $Services | Where-Object { -not (Test-Health $_.Port) }
if ($pending) {
    Write-Step 'Собираю backend (первый раз — несколько минут)'
    Push-Location $Backend
    $packages = $pending | ForEach-Object { '-p'; $_.Name }
    & cargo build @packages
    $buildCode = $LASTEXITCODE
    Pop-Location
    if ($buildCode -ne 0) { Stop-Start 'cargo build завершился с ошибкой.' }
    Write-Ok 'backend собран'
}

Write-Step 'Запускаю сервисы'
foreach ($service in $Services) {
    if (Test-Health $service.Port) { Write-Ok "$($service.Name) уже работает на :$($service.Port)"; continue }
    $command = "title $($service.Title) && cargo run -q -p $($service.Name)"
    Start-Process cmd.exe -ArgumentList '/k', $command -WorkingDirectory $Backend
}
foreach ($service in $Services) {
    $up = $false
    for ($i = 0; $i -lt 120; $i++) {
        if (Test-Health $service.Port) { $up = $true; break }
        Start-Sleep -Seconds 1
    }
    if (-not $up) { Stop-Start "$($service.Name) не ответил на :$($service.Port). Смотрите его окно." }
    Write-Ok "$($service.Name)  http://localhost:$($service.Port)"
}

Write-Step 'Открываю desktop-клиент'
Write-Host '   Вход: введите почту и откройте ссылку из окна «Stargem: auth».' -ForegroundColor Gray
Write-Host '   Или нажмите «Продолжить без входа» — будут доступны бесплатные модели.' -ForegroundColor Gray
Write-Host '   Закрытие этого окна останавливает клиент; сервисы живут в своих окнах.' -ForegroundColor DarkGray
& pnpm --dir desktop dev
