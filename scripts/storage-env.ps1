$rootStorage = 'D:/DevStorage/PickMyView'
$env:TEMP = "$rootStorage/temp"
$env:TMP = $env:TEMP
$env:TMPDIR = $env:TEMP
$env:NPM_CONFIG_CACHE = "$rootStorage/npm"
$env:PLAYWRIGHT_BROWSERS_PATH = "$rootStorage/browsers"
$env:XDG_CACHE_HOME = "$rootStorage/cache"
$env:NODE_COMPILE_CACHE = "$rootStorage/cache/node-compile"
[IO.Directory]::CreateDirectory($env:NODE_COMPILE_CACHE) | Out-Null
$env:PIP_CACHE_DIR = "$rootStorage/python"
$env:PYTHONPYCACHEPREFIX = "$rootStorage/python"
$env:NEXT_TELEMETRY_DISABLED = '1'
$env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = '1'
$env:LOCALAPPDATA = "$rootStorage/cache"
$env:APPDATA = "$rootStorage/cache"
foreach ($key in 'TEMP','TMP','TMPDIR','NPM_CONFIG_CACHE','PLAYWRIGHT_BROWSERS_PATH','XDG_CACHE_HOME','PIP_CACHE_DIR','PYTHONPYCACHEPREFIX','NODE_COMPILE_CACHE') {
    $path = [Environment]::GetEnvironmentVariable($key)
    if (-not (Test-Path -LiteralPath $path -PathType Container)) { throw "Missing storage directory: $path" }
}
node -e "const fs=require('node:fs'); for(const key of ['TEMP','TMP','TMPDIR','NPM_CONFIG_CACHE','PLAYWRIGHT_BROWSERS_PATH','XDG_CACHE_HOME','PIP_CACHE_DIR','PYTHONPYCACHEPREFIX','NODE_COMPILE_CACHE']) {const path=process.env[key]; if(!path.startsWith('D:/DevStorage/PickMyView/') || !fs.statSync(path).isDirectory()) process.exit(1)}"
if ($LASTEXITCODE -ne 0) { throw 'Child process D-drive verification failed' }
