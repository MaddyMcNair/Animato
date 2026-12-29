# Antigravity Remotion Render Script for Windows (PowerShell)
# Usage: powershell -ExecutionPolicy Bypass -File .\render.ps1
# Ensures strict hardware safety (--concurrency 1, --gl angle) per Universal Rules.

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  Animato / Animated Shorts Kit - Remotion Renderer" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

# 1. Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js is not found. Please install Node.js (LTS) from https://nodejs.org" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# 2. Check dependencies
if (-not (Test-Path "node_modules/remotion")) {
    Write-Host "First-time setup: installing dependencies (npm install)..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "npm install failed." -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

# 3. Discover video directories
$videoDirs = Get-ChildItem -Path "src/videos" -Directory | Where-Object { $_.Name -match "^[0-9]" }
if ($videoDirs.Count -eq 0) {
    Write-Host "No video folders found in src/videos/" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "`nAvailable videos:" -ForegroundColor Green
for ($i = 0; $i -lt $videoDirs.Count; $i++) {
    Write-Host "  $($i + 1)) $($videoDirs[$i].Name)"
}

if ($videoDirs.Count -eq 1) {
    $sel = 1
} else {
    $sel = Read-Host "`nChoose video number (1-$($videoDirs.Count)) [Default: 1]"
    if ([string]::IsNullOrWhiteSpace($sel)) { $sel = 1 }
}

$videoName = $videoDirs[[int]$sel - 1].Name
$env:VIDEO = $videoName
Write-Host "`nSelected video: $videoName" -ForegroundColor Cyan

# 4. Run automated gate checks
Write-Host "`nRunning automated gates verification..." -ForegroundColor Yellow
npx tsx --tsconfig "src/videos/$videoName/tsconfig.json" src/engine/check/gates.ts
if ($LASTEXITCODE -ne 0) {
    Write-Host "`n[!] GATES FAILED - rendering blocked. Review gate failures or consult Antigravity." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "[OK] All hard gates passed." -ForegroundColor Green

# 5. Format selection
Write-Host "`nSelect render resolution:"
Write-Host "  1) Preview (540x960, fast draft)"
Write-Host "  2) Full HD (1080x1920, 30fps)"
Write-Host "  3) 2K Master (1440x2560, scale 1.3333, CRF 16)"
$resChoice = Read-Host "Choose 1, 2, or 3 [Default: 1]"
if ([string]::IsNullOrWhiteSpace($resChoice)) { $resChoice = "1" }

$extraFlags = @("--codec", "h264", "--concurrency=1", "--gl=angle")

if ($resChoice -eq "2") {
    $comp = "Video"
    $suf = "full"
} elseif ($resChoice -eq "3") {
    $comp = "Video"
    $suf = "2k_crf16"
    $extraFlags += @("--scale", "1.3333", "--crf", "16")
} else {
    $comp = "Preview"
    $suf = "preview"
}

if (-not (Test-Path "out")) { New-Item -ItemType Directory -Path "out" | Out-Null }
$outFile = "out\${videoName}_${suf}.mp4"
$suffixLetters = [char[]](98..103) # b..g
foreach ($char in $suffixLetters) {
    if (-not (Test-Path $outFile)) { break }
    $outFile = "out\${videoName}_${suf}_${char}.mp4"
}

Write-Host "`nRendering $comp to $outFile..." -ForegroundColor Cyan
npx remotion render src/index.ts $comp "$outFile" @extraFlags

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n[SUCCESS] Render complete: $outFile" -ForegroundColor Green
    if (Test-Path "out") { Start-Process "out" }
} else {
    Write-Host "`n[ERROR] Remotion render failed with exit code $LASTEXITCODE." -ForegroundColor Red
}

Read-Host "`nPress Enter to close"
