[CmdletBinding()]
param(
  [Parameter(Mandatory)][ValidatePattern('^phase11-rc[1-9][0-9]*$')][string]$Candidate,
  [Parameter(Mandatory)][ValidatePattern('^[a-z0-9-]{2,48}$')][string]$Run
)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/storage-env.ps1"
$repo = (Resolve-Path "$PSScriptRoot/..").Path
Set-Location -LiteralPath $repo
$build = "$rootStorage/builds/$Candidate"
$reference = "$rootStorage/builds/phase5-reference-1853014"
if ((Get-Content "$reference/apps/web/.next/BUILD_ID" -Raw).Trim() -ne 't9A5-DtBKizGH85Zt5o9m') {
  throw 'Phase 4 geometry reference mismatch'
}
python -B scripts/candidate.py verify $Candidate
if ($LASTEXITCODE) { throw 'Candidate verification failed' }
$output = "$rootStorage/temp/$Run"
$logs = "$rootStorage/logs/$Run"
New-Item -ItemType Directory -Path $output,$logs | Out-Null
$script:failed = @()
function Invoke-ReleaseCheck([string]$Label, [string]$Script, [string[]]$Parameters) {
  & node "$repo/tests/$Script.mjs" @Parameters *> "$logs/$Label.log"
  $status = $LASTEXITCODE
  $row = "$(Get-Date -Format o) $Label $status"
  Add-Content -LiteralPath "$logs/validation.status" -Value $row
  Write-Output $row
  if ($status) { $script:failed += $Label }
}
# The initial verifier requires a clean environment. Limit these variables
# to the job block so the final verifier sees the same clean environment.
try {
  $env:PMV_BROWSER_CHANNEL = 'chromium'
  $env:PMV_RENDER_BUILD = $build
  $env:PMV_VISUAL_OUTPUT = "$output/visual"
  Push-Location -LiteralPath $build
  try { Invoke-ReleaseCheck smoke smoke } finally { Pop-Location }
  Invoke-ReleaseCheck matrix compatibility @($build, "$output/matrix.json")
  Invoke-ReleaseCheck camera cinematic @($build, "$output/camera")
  Invoke-ReleaseCheck visual render-visual @($reference)
  Invoke-ReleaseCheck session immersive-session @($build, "$output/session")
  Invoke-ReleaseCheck recovery immersive-recovery @($build, "$output/recovery")
  Invoke-ReleaseCheck stability resource-stability @($build, "$output/stability.json")
  Invoke-ReleaseCheck load observe-load @($build, "$output/load.json")
  Invoke-ReleaseCheck inference recommendation-performance @($build, "$output/inference")
} finally {
  $env:PMV_BROWSER_CHANNEL = $null
  $env:PMV_RENDER_BUILD = $null
  $env:PMV_VISUAL_OUTPUT = $null
}
python -B scripts/candidate.py verify $Candidate
if ($LASTEXITCODE -or $script:failed.Count) { throw "Review receipt and failures $script:failed" }
