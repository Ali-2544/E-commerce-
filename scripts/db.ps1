# -----------------------------------------------------------------------------
# Local dev database control script (Windows / PowerShell).
#
# Runs a self-contained PostgreSQL 16 cluster on port 5433 using the binaries
# from the system PostgreSQL install. Data lives in ./.localdb (gitignored).
# This does NOT touch the native Postgres service on port 5432.
#
# Usage:
#   powershell -ExecutionPolicy Bypass -File scripts/db.ps1 start
#   powershell -ExecutionPolicy Bypass -File scripts/db.ps1 stop
#   powershell -ExecutionPolicy Bypass -File scripts/db.ps1 status
# -----------------------------------------------------------------------------
param(
  [ValidateSet('start', 'stop', 'status')]
  [string]$Action = 'status'
)

$ErrorActionPreference = 'Stop'
$PgBin = 'C:\Program Files\PostgreSQL\16\bin'
$DataDir = Join-Path (Split-Path $PSScriptRoot -Parent) '.localdb'
$LogFile = Join-Path $DataDir 'server.log'

if (-not (Test-Path "$PgBin\pg_ctl.exe")) {
  Write-Error "pg_ctl not found at $PgBin. Edit `$PgBin in this script to point at your PostgreSQL bin folder."
  exit 1
}

switch ($Action) {
  'start' {
    & "$PgBin\pg_ctl.exe" -D $DataDir -l $LogFile -o '-p 5433' start
  }
  'stop' {
    & "$PgBin\pg_ctl.exe" -D $DataDir stop -m fast
  }
  'status' {
    & "$PgBin\pg_ctl.exe" -D $DataDir status
  }
}
