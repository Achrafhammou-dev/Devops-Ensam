param(
    [Parameter(Mandatory=$true)][ValidateSet('lint','test','build')][string]$Case,
    [Parameter(Mandatory=$true)][ValidateSet('Break','Fix')][string]$Action
)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
function Run-Git {
    & git @args
    if ($LASTEXITCODE -ne 0) { throw "git failed (exit $LASTEXITCODE)" }
}
if (Run-Git status --porcelain) { throw 'Working tree must be clean. Commit or stash changes first.' }
$branch = "ci/erreur-$Case"
$file = if ($Case -eq 'build') { 'src/main.ts' } else { 'src/app/app.component.ts' }
if ($Action -eq 'Break') {
    Run-Git switch main
    Run-Git pull --ff-only origin main
    Run-Git switch -c $branch
    $fullPath = Join-Path (Get-Location).Path $file
    $original = [IO.File]::ReadAllText($fullPath)
    switch ($Case) {
        'lint' {
            $old = "  title = 'DevOps Atelier 3';"
            $new = $old + "`n  demoLint(): string {`n    let message = 'Hello DevOps';`n    return message;`n  }"
        }
        'test' {
            $old = "  title = 'DevOps Atelier 3';"
            $new = "  title = 'Wrong Title';"
        }
        'build' {
            $old = 'bootstrapApplication(AppComponent)'
            $new = "const appName: string = 123;`nconsole.log(appName);`n`nbootstrapApplication(AppComponent)"
        }
    }
    if (-not $original.Contains($old)) { throw 'Expected source not found; use docs/ATELIER-03.md to edit manually.' }
    [IO.File]::WriteAllText($fullPath, $original.Replace($old, $new), (New-Object System.Text.UTF8Encoding($false)))
    Run-Git add -- $file
    Run-Git commit -m "Simulate $Case error"
    Write-Host "Now run: git push -u origin $branch" -ForegroundColor Yellow
} else {
    $current = Run-Git branch --show-current
    if ($current -ne $branch) { throw "Switch to $branch before fixing." }
    # Each exercise changes only one file. Restore the previous clean version on the same branch.
    Run-Git restore --source=HEAD^ -- $file
    Run-Git add -- $file
    Run-Git commit -m "Fix $Case error"
    Write-Host 'Now run: git push; inspect the same pull request and merge only after success.' -ForegroundColor Green
}
