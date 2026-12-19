param(
  [string]$OutRoot = '',
  [switch]$IncludeD1
)
$ErrorActionPreference = 'Stop'
$repoRoot = (git rev-parse --show-toplevel).Trim()
if (-not $OutRoot) {
  $OutRoot = Join-Path (Split-Path $repoRoot -Parent) 'Splice-Backups'
}
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$tag   = (git describe --tags --always).Trim()
$dest  = Join-Path $OutRoot "splice-$tag-$stamp"
New-Item -ItemType Directory -Path $dest -Force | Out-Null

$bundlePath = Join-Path $dest "splice-repo-$tag.bundle"
git bundle create $bundlePath --all
git bundle verify $bundlePath

if (Test-Path (Join-Path $repoRoot 'docs\SPLICE-CANONICAL-LEDGER.json')) {
  Copy-Item (Join-Path $repoRoot 'docs\SPLICE-CANONICAL-LEDGER.json') (Join-Path $dest 'SPLICE-CANONICAL-LEDGER.json')
}

if ($IncludeD1) {
  $sqlPath = Join-Path $dest "splice-prod-db-$stamp.sql"
  npx wrangler d1 export splice-prod-db --remote --output $sqlPath
}

$hashes = Get-ChildItem $dest -File | ForEach-Object {
  $h = Get-FileHash $_.FullName -Algorithm SHA256
  "$($h.Hash)  $($_.Name)"
}
[System.IO.File]::WriteAllLines((Join-Path $dest 'SHA256SUMS.txt'), $hashes, [System.Text.UTF8Encoding]::new($false))
Write-Host "`nCold backup verified at: $dest" -ForegroundColor Green
Get-ChildItem $dest | Select-Object Name, Length | Format-Table -AutoSize