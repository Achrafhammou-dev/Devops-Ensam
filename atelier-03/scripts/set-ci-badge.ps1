$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$remote = & git remote get-url origin
if ($LASTEXITCODE -ne 0) { throw 'Configure the origin remote first.' }
if ($remote -notmatch '^(?:https://github\.com/|git@github\.com:)([^/]+/[^/]+?)(?:\.git)?$') { throw 'Expected GitHub origin URL.' }
$repo = $Matches[1]
$badge = "[![CI](https://github.com/$repo/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/$repo/actions/workflows/ci.yml)"
$path = Join-Path (Get-Location).Path 'README.md'
$text = [IO.File]::ReadAllText($path)
$pattern = '(?s)<!-- CI-BADGE-START -->.*?<!-- CI-BADGE-END -->'
$replacement = "<!-- CI-BADGE-START -->`n$badge`n<!-- CI-BADGE-END -->"
[IO.File]::WriteAllText($path, [regex]::Replace($text, $pattern, $replacement), (New-Object System.Text.UTF8Encoding($false)))
Write-Host 'README badge configured. Commit README.md through a pull request.' -ForegroundColor Green
