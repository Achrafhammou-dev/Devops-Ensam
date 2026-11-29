$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
if (Test-Path 'package-lock.json') { npm.cmd ci } else { npm.cmd install --no-audit --no-fund }
if ($LASTEXITCODE -ne 0) { throw 'npm installation failed' }
