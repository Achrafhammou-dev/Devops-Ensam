$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
foreach ($task in @('lint','test:ci','build')) { npm.cmd run $task; if ($LASTEXITCODE -ne 0) { throw "Failed: $task" } }
