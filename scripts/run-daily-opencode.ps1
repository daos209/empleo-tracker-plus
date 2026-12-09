param(
  [string]$Date = (Get-Date -Format 'yyyy-MM-dd')
)

$ErrorActionPreference = 'Stop'
$Project = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$ReportDir = Join-Path $Project 'reports\daily'
New-Item -ItemType Directory -Force -Path $ReportDir | Out-Null

$PromptFile = Join-Path $Project 'automation\daily-update-prompt.txt'
$Prompt = Get-Content -Raw -Encoding UTF8 -LiteralPath $PromptFile
$Prompt = $Prompt.Replace('{DATE}', $Date).Replace('{PROJECT}', $Project)
$LogFile = Join-Path $ReportDir "$Date.opencode.log"

if (-not (Get-Command opencode -ErrorAction SilentlyContinue)) { throw 'No se encontró `opencode`. Instálalo/autentícatelo o usa scripts/daily-scan.mjs.' }

& opencode run $Prompt --title "Empleo diario verificado $Date" 2>&1 | Tee-Object -FilePath $LogFile -Encoding UTF8
if ($LASTEXITCODE -ne 0) { throw "opencode run falló con código $LASTEXITCODE. Ver $LogFile." }
