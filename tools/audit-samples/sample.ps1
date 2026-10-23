$name = "World"
Write-Host "Hello $name" -ForegroundColor Green
Get-ChildItem -Path . | Where-Object { $_.Length -gt 1KB }
