<#
.SYNOPSIS
  Registers a Windows Scheduled Task to auto-update Danial Steel HSE Portal from GitHub.

.DESCRIPTION
  Runs scripts\update-windows.ps1 every N minutes (default: 10 minutes) in the background.
  Run this script once in PowerShell as Administrator on Windows Server.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\install-auto-update-task.ps1 -DeployPath "C:\inetpub\wwwroot\danial-hse-portal" -IntervalMinutes 10
#>

[CmdletBinding()]
param(
  [string]$TaskName = "DanialSteelHSE-AutoUpdate",
  [string]$RepoPath = (Split-Path -Parent $PSScriptRoot),
  [string]$DeployPath = "C:\inetpub\wwwroot\danial-hse-portal",
  [string]$Branch = "main",
  [int]$IntervalMinutes = 10
)

$ErrorActionPreference = "Stop"

$UpdateScript = Join-Path $RepoPath "scripts\update-windows.ps1"
if (-not (Test-Path $UpdateScript)) {
  throw "Update script not found at '$UpdateScript'."
}

$Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$UpdateScript`" -RepoPath `"$RepoPath`" -DeployPath `"$DeployPath`" -Branch `"$Branch`""

$Action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $Arguments -WorkingDirectory $RepoPath
$Trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) `
  -RepetitionInterval (New-TimeSpan -Minutes $IntervalMinutes) `
  -RepetitionDuration (New-TimeSpan -Days 3650)

$Settings = New-ScheduledTaskSettingsSet `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -StartWhenAvailable `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 15) `
  -MultipleInstances IgnoreNew

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $Action `
  -Trigger $Trigger `
  -Settings $Settings `
  -User "SYSTEM" `
  -RunLevel Highest `
  -Force | Out-Null

Write-Host ""
Write-Host "Scheduled Task '$TaskName' registered successfully!" -ForegroundColor Green
Write-Host "  RepoPath        : $RepoPath"
Write-Host "  DeployPath      : $DeployPath"
Write-Host "  Branch          : $Branch"
Write-Host "  Interval        : Every $IntervalMinutes minutes"
Write-Host "  Log file        : $(Join-Path $RepoPath 'logs\update.log')"
Write-Host ""
Write-Host "Tip: To remove this task later run:"
Write-Host "  Unregister-ScheduledTask -TaskName '$TaskName' -Confirm:`$false"
