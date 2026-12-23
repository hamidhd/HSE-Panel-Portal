<#
.SYNOPSIS
  Updates Danial Steel HSE Portal on Windows Server (IIS) directly from GitHub.

.DESCRIPTION
  Pulls latest changes from GitHub (outbound only; no inbound webhook needed),
  installs dependencies only when package files change, builds with Vite,
  creates a timestamped backup of the previous deployment, and atomically
  syncs dist/ to the IIS site folder via robocopy.
  Also supports -Rollback to restore the previous working backup immediately.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\update-windows.ps1

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\update-windows.ps1 -DeployPath "C:\inetpub\wwwroot\danial-hse-portal" -Branch "main"

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\update-windows.ps1 -Force

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\update-windows.ps1 -Rollback
#>

[CmdletBinding()]
param(
  [string]$RepoPath = (Split-Path -Parent $PSScriptRoot),
  [string]$DeployPath = "C:\inetpub\wwwroot\danial-hse-portal",
  [string]$Branch = "main",
  [string]$BackupRoot = "C:\inetpub\backups\danial-hse-portal",
  [int]$KeepBackups = 5,
  [switch]$Force,
  [switch]$SkipInstall,
  [switch]$Rollback
)

$ErrorActionPreference = "Stop"

# Ensure logs directory exists
$LogDir = Join-Path $RepoPath "logs"
if (-not (Test-Path $LogDir)) {
  New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}
$LogFile = Join-Path $LogDir "update.log"

function Write-Log {
  param([string]$Message, [string]$Level = "INFO")
  $stamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  $line = "[$stamp] [$Level] $Message"
  Write-Host $line
  Add-Content -Path $LogFile -Value $line -Encoding UTF8
}

function Ensure-Directory {
  param([string]$Path)
  if (-not (Test-Path $Path)) {
    New-Item -ItemType Directory -Path $Path -Force | Out-Null
  }
}

function Invoke-RobocopyMirror {
  param(
    [string]$Source,
    [string]$Destination
  )
  Ensure-Directory $Destination
  # robocopy returns codes 0-7 for success, >=8 for errors
  $args = @(
    $Source,
    $Destination,
    "/MIR",
    "/R:2",
    "/W:2",
    "/NFL",
    "/NDL",
    "/NJH",
    "/NJS",
    "/NP"
  )
  & robocopy @args | Out-Null
  $code = $LASTEXITCODE
  if ($code -ge 8) {
    throw "Robocopy failed with exit code $code (from '$Source' to '$Destination')."
  }
}

# --- Prevent overlapping update runs ---
$LockFile = Join-Path $env:TEMP "danial-hse-portal-update.lock"
if (Test-Path $LockFile) {
  $lockAge = (Get-Date) - (Get-Item $LockFile).LastWriteTime
  if ($lockAge.TotalMinutes -lt 20) {
    Write-Log "Another update process is already running (lock age: $([int]$lockAge.TotalMinutes) min). Exiting." "WARN"
    exit 0
  }
  Remove-Item $LockFile -Force -ErrorAction SilentlyContinue
}
Set-Content -Path $LockFile -Value $PID -Encoding ASCII

try {
  # --- Rollback Mode ---
  if ($Rollback) {
    if (-not (Test-Path $BackupRoot)) {
      throw "No backup folder found at '$BackupRoot'."
    }
    $latestBackup = Get-ChildItem -Path $BackupRoot -Directory | Sort-Object Name -Descending | Select-Object -First 1
    if (-not $latestBackup) {
      throw "No backups available inside '$BackupRoot'."
    }
    Write-Log "Rolling back '$DeployPath' from backup '$($latestBackup.FullName)'..."
    Invoke-RobocopyMirror -Source $latestBackup.FullName -Destination $DeployPath
    Write-Log "Rollback completed successfully." "OK"
    exit 0
  }

  # --- Verify tools ---
  if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw "Git is not installed or not in PATH."
  }
  if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "Node.js / npm is not installed or not in PATH."
  }

  Set-Location $RepoPath
  Write-Log "Checking repository at '$RepoPath' (branch: $Branch)..."

  # Verify git repo
  & git rev-parse --is-inside-work-tree | Out-Null
  if ($LASTEXITCODE -ne 0) {
    throw "'$RepoPath' is not a valid Git repository."
  }

  $localCommit = (& git rev-parse HEAD).Trim()
  Write-Log "Fetching origin/$Branch from GitHub..."
  & git fetch origin $Branch --prune
  if ($LASTEXITCODE -ne 0) {
    throw "git fetch failed. Check server internet access and GitHub credentials."
  }

  $remoteCommit = (& git rev-parse "origin/$Branch").Trim()

  if (($localCommit -eq $remoteCommit) -and (-not $Force)) {
    Write-Log "Already up to date at commit $($localCommit.Substring(0, 7)). No rebuild needed."
    exit 0
  }

  Write-Log "Update detected: $($localCommit.Substring(0, 7)) -> $($remoteCommit.Substring(0, 7))"

  # Detect whether dependencies changed between commits
  $changedFiles = & git diff --name-only "$localCommit" "$remoteCommit"
  $depsChanged = $false
  foreach ($f in $changedFiles) {
    if ($f -match "^(package\.json|package-lock\.json|bun\.lock)$") {
      $depsChanged = $true
      break
    }
  }

  # Pull cleanly (reset tracked files to remote branch to avoid merge conflicts on server)
  & git checkout $Branch | Out-Null
  & git pull --ff-only origin $Branch
  if ($LASTEXITCODE -ne 0) {
    Write-Log "Fast-forward pull failed; aligning working tree to origin/$Branch..." "WARN"
    & git reset --hard "origin/$Branch"
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to update repository to origin/$Branch."
    }
  }

  # Install packages only when needed or when node_modules is missing
  $needInstall = $depsChanged -or (-not (Test-Path (Join-Path $RepoPath "node_modules")))
  if ((-not $SkipInstall) -and $needInstall) {
    Write-Log "Installing npm dependencies..."
    if (Test-Path (Join-Path $RepoPath "package-lock.json")) {
      & npm ci --no-audit --no-fund
      if ($LASTEXITCODE -ne 0) {
        Write-Log "npm ci failed; retrying with npm install..." "WARN"
        & npm install --no-audit --no-fund
      }
    } else {
      & npm install --no-audit --no-fund
    }
    if ($LASTEXITCODE -ne 0) {
      throw "Dependency installation failed. Live site was NOT modified."
    }
  } else {
    Write-Log "No dependency changes detected; skipping npm install."
  }

  # Build new production bundle
  Write-Log "Running production build (npm run build)..."
  & npm run build
  if ($LASTEXITCODE -ne 0) {
    throw "Production build failed! Live IIS site remains untouched."
  }

  $DistPath = Join-Path $RepoPath "dist"
  if (-not (Test-Path (Join-Path $DistPath "index.html"))) {
    throw "Build output missing dist\index.html. Aborting deploy."
  }

  # Backup current live site before overwriting
  if (Test-Path (Join-Path $DeployPath "index.html")) {
    Ensure-Directory $BackupRoot
    $backupStamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $backupTarget = Join-Path $BackupRoot $backupStamp
    Write-Log "Creating backup of current live site at '$backupTarget'..."
    Invoke-RobocopyMirror -Source $DeployPath -Destination $backupTarget

    # Prune old backups
    $oldBackups = Get-ChildItem -Path $BackupRoot -Directory | Sort-Object Name -Descending | Select-Object -Skip $KeepBackups
    foreach ($old in $oldBackups) {
      Remove-Item $old.FullName -Recurse -Force -ErrorAction SilentlyContinue
    }
  }

  # Deploy dist/ to IIS folder
  Write-Log "Deploying new build to IIS path '$DeployPath'..."
  Invoke-RobocopyMirror -Source $DistPath -Destination $DeployPath

  # Verify web.config exists in deployed folder
  $deployedWebConfig = Join-Path $DeployPath "web.config"
  if (-not (Test-Path $deployedWebConfig)) {
    Write-Log "Warning: web.config not found in '$DeployPath'." "WARN"
  }

  $newCommitShort = (& git rev-parse --short HEAD).Trim()
  Write-Log "Deployment succeeded! Live portal is now at commit $newCommitShort." "OK"
}
catch {
  Write-Log $_.Exception.Message "ERROR"
  exit 1
}
finally {
  Remove-Item $LockFile -Force -ErrorAction SilentlyContinue
}
