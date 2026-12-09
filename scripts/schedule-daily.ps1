param(
  [string]$TaskName = 'EmpleoTrackerPlusDaily',
  [string]$Time = '08:00'
)

$ErrorActionPreference = 'Stop'
$Project = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$Runner = Join-Path $PSScriptRoot 'run-daily-opencode.ps1'
$Command = "powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$Runner`""

schtasks.exe /Create /SC DAILY /ST $Time /TN $TaskName /TR $Command /F | Out-Null
schtasks.exe /Query /TN $TaskName /V /FO LIST
Write-Host "Tarea $TaskName diario $Time. No auto-postular, no contacto, no auto re-ranking."
Write-Host "Para ejecutar scan verificado sin OpenCode: node `"$Project\scripts\daily-scan.mjs`""
Write-Host "Para cancelar: schtasks /Delete /TN $TaskName /F"
