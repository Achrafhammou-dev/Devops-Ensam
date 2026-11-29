param([ValidateRange(1,500)][int]$Requests=50,[ValidateRange(0,100)][int]$ErrorPercent=30)
$ErrorActionPreference = 'Stop'
for ($i=1; $i -le $Requests; $i++) {
    $endpoint = if ((Get-Random -Minimum 0 -Maximum 100) -lt $ErrorPercent) { 'error' } else { 'health' }
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/$endpoint" -UseBasicParsing -TimeoutSec 5
        Write-Host "$i HTTP $($response.StatusCode) /$endpoint"
    } catch {
        if ($_.Exception.Response) { Write-Host "$i HTTP $([int]$_.Exception.Response.StatusCode) /$endpoint" -ForegroundColor Yellow } else { throw }
    }
    Start-Sleep -Milliseconds 300
}
