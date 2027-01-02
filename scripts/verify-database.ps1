[CmdletBinding()]
param(
  [string]$PostgresBin = 'D:/DevStorage/PickMyView/downloads/postgres18/pgsql/bin',
  [ValidateRange(1024,65535)][int]$Port = 15439,
  [switch]$RefreshSchema,
  [switch]$Scale,
  [switch]$DemoPermissions,
  [switch]$DemoProbe,
  [string]$OpenSSL = 'D:/Git/usr/bin/openssl.exe'
)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/storage-env.ps1"
$repo = (Resolve-Path "$PSScriptRoot/..").Path
$bin = (Resolve-Path $PostgresBin).Path
if ([IO.Path]::GetPathRoot($bin) -ne 'D:\') { throw 'PostgreSQL tools must reside on D' }
$runDir = Join-Path $env:TEMP ('phase3-db-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $runDir | Out-Null
$cluster = Join-Path $runDir 'cluster'
$serverLog = Join-Path $runDir 'postgres.log'
$previous = @{}
foreach ($key in 'PGUSER','PGPASSWORD','PGHOST','PGPORT','PGDATABASE','DATABASE_URL','PMV_FIXTURE_TLS_CERT','PMV_FIXTURE_TLS_KEY','NODE_EXTRA_CA_CERTS') {
  $previous[$key] = [Environment]::GetEnvironmentVariable($key)
}
$started = $false
function Check-Exit([string]$Step) {
  if ($LASTEXITCODE -ne 0) { throw "$Step failed (exit $LASTEXITCODE)" }
}
try {
  $env:PGUSER = 'pmv_fixture'
  $env:PGPASSWORD = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
  $env:PGHOST = '127.0.0.1'
  $env:PGPORT = "$Port"
  $env:PGDATABASE = 'postgres'
  $principal = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
  icacls.exe $runDir /inheritance:r /grant:r "*${principal}:(OI)(CI)F" | Out-Null
  Check-Exit 'Restrict fixture directory'
  $passwordFile = Join-Path $runDir 'init-password'
  try {
    [IO.File]::WriteAllText($passwordFile, $env:PGPASSWORD)
    & "$bin/initdb.exe" -D $cluster -U $env:PGUSER --auth=scram-sha-256 "--pwfile=$passwordFile" --encoding=UTF8 --locale=C
    Check-Exit 'Initialize fixture cluster'
  } finally {
    if (Test-Path -LiteralPath $passwordFile) { Remove-Item -LiteralPath $passwordFile }
  }
  # PostgreSQL outlives pg_ctl. Give the launcher files instead of the caller's captured pipes.
  $start = Start-Process -FilePath "$bin/pg_ctl.exe" -ArgumentList @(
    '-D', ('"{0}"' -f $cluster), '-l', ('"{0}"' -f $serverLog),
    '-o', ('"-p {0} -h 127.0.0.1"' -f $Port), '-w', 'start'
  ) -WindowStyle Hidden -PassThru -RedirectStandardOutput "$runDir/start.log" -RedirectStandardError "$runDir/start-error.log"
  $start.WaitForExit()
  if ($start.ExitCode -ne 0) { throw "Start PostgreSQL failed. See $runDir/start-error.log" }
  $started = $true
  & "$bin/createdb.exe" pmv_source
  Check-Exit 'Create fixture database'
  $env:PGDATABASE = 'pmv_source'
  $env:DATABASE_URL = "postgresql://${env:PGUSER}:${env:PGPASSWORD}@127.0.0.1:${Port}/pmv_source"
  & "$repo/node_modules/.bin/prisma.cmd" migrate deploy --config "$repo/prisma.config.ts"
  Check-Exit 'Apply migrations'
  & "$repo/node_modules/.bin/prisma.cmd" migrate deploy --config "$repo/prisma.config.ts"
  Check-Exit 'Reapply migrations'
  if ($DemoPermissions -or $DemoProbe) {
    & "$bin/psql.exe" -X -v ON_ERROR_STOP=1 -f "$repo/tests/database/demo-runtime.sql"
    Check-Exit 'Restricted demonstration grants'
    Write-Output 'Verified demonstration roles, lock-only writes and account erasure'
    if ($DemoProbe) {
      & "$repo/node_modules/.bin/tsx.cmd" --tsconfig "$repo/apps/web/tsconfig.json" "$repo/scripts/seed-discovery.ts"
      Check-Exit 'Seed local discovery samples'
      $env:PMV_FIXTURE_TLS_CERT = Join-Path $runDir 'issuer.crt'
      $env:PMV_FIXTURE_TLS_KEY = Join-Path $runDir 'issuer.key'
      & $OpenSSL req -quiet -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=localhost' -addext 'subjectAltName=DNS:localhost' -keyout $env:PMV_FIXTURE_TLS_KEY -out $env:PMV_FIXTURE_TLS_CERT
      Check-Exit 'Generate temporary gateway certificate'
      $env:NODE_EXTRA_CA_CERTS = $env:PMV_FIXTURE_TLS_CERT
      & node "$repo/tests/loopback-probe.mjs"
      Check-Exit 'Filtered full-stack loopback probe'
    }
    return
  }
  if ($RefreshSchema) {
    & "$repo/node_modules/.bin/prisma.cmd" db pull --config "$repo/prisma.config.ts"
    Check-Exit 'Introspect migrated schema'
  }
  & "$repo/node_modules/.bin/prisma.cmd" validate --config "$repo/prisma.config.ts"
  Check-Exit 'Validate Prisma schema'
  & "$repo/node_modules/.bin/prisma.cmd" generate --config "$repo/prisma.config.ts"
  Check-Exit 'Generate API client'
  & "$bin/psql.exe" -X -v ON_ERROR_STOP=1 -f "$repo/tests/database/foundation.sql"
  Check-Exit 'Denial fixtures'
  $erasedId = [guid]::NewGuid().ToString()
  & "$bin/psql.exe" -X -v ON_ERROR_STOP=1 -c "INSERT INTO account(id,issuer,subject) VALUES ('$erasedId','restore-fixture','erase-after-backup'); INSERT INTO profile(account_id) VALUES ('$erasedId')"
  Check-Exit 'Seed populated backup'
  $backup = Join-Path $runDir 'foundation.dump'
  & "$bin/pg_dump.exe" -Fc -f $backup
  Check-Exit 'Backup'
  & "$bin/psql.exe" -X -v ON_ERROR_STOP=1 -c "BEGIN; INSERT INTO erasure_tombstone(account_id) VALUES ('$erasedId'); DELETE FROM account WHERE id='$erasedId'; COMMIT"
  Check-Exit 'Record post-backup erasure'
  $tombstones = Join-Path $runDir 'erasure.csv'
  & "$bin/psql.exe" -X -v ON_ERROR_STOP=1 -c "\copy erasure_tombstone TO '$tombstones' CSV"
  Check-Exit 'Export current tombstones'
  & "$bin/createdb.exe" pmv_restored
  Check-Exit 'Create restore target'
  & "$bin/pg_restore.exe" --exit-on-error --single-transaction -d pmv_restored $backup
  Check-Exit 'Restore'
  $env:PGDATABASE = 'pmv_restored'
  $restored = & "$bin/psql.exe" -X -At -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM profile WHERE account_id='$erasedId'"
  Check-Exit 'Inspect restored profile'
  if ($restored -ne '1') { throw 'Expected the pre-erasure profile in the restored backup' }
  & "$bin/psql.exe" -X --single-transaction -v ON_ERROR_STOP=1 -c 'CREATE TEMP TABLE current_erasures (LIKE erasure_tombstone)' -c "\copy current_erasures FROM '$tombstones' CSV" -c 'INSERT INTO erasure_tombstone SELECT * FROM current_erasures ON CONFLICT (account_id) DO NOTHING'
  Check-Exit 'Import post-backup tombstones'
  $replayed = & "$bin/psql.exe" -X -At -v ON_ERROR_STOP=1 -c 'SELECT replay_account_erasure()' -c 'SELECT replay_account_erasure()'
  Check-Exit 'Replay erasure'
  if (($replayed -join ',') -ne '1,0') { throw 'Expected one erasure and an idempotent replay' }
  & "$bin/psql.exe" -X -v ON_ERROR_STOP=1 -f "$repo/tests/database/foundation.sql"
  Check-Exit 'Restored denial fixtures'
  $env:DATABASE_URL = "postgresql://${env:PGUSER}:${env:PGPASSWORD}@127.0.0.1:${Port}/pmv_restored"
  & "$repo/node_modules/.bin/tsc.cmd" -p "$repo/apps/api"
  Check-Exit 'Compile API for integration tests'
  $env:PMV_FIXTURE_TLS_CERT = Join-Path $runDir 'issuer.crt'
  $env:PMV_FIXTURE_TLS_KEY = Join-Path $runDir 'issuer.key'
  & $OpenSSL req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=PickMyView fixture' -addext 'subjectAltName=IP:127.0.0.1' -keyout $env:PMV_FIXTURE_TLS_KEY -out $env:PMV_FIXTURE_TLS_CERT
  Check-Exit 'Generate temporary issuer certificate'
  $env:NODE_EXTRA_CA_CERTS = $env:PMV_FIXTURE_TLS_CERT
  & "$repo/node_modules/.bin/tsx.cmd" --tsconfig "$repo/apps/web/tsconfig.json" "$repo/scripts/seed-discovery.ts"
  Check-Exit 'Seed discovery sessions'
  # Keep migration and fixture administration out of the HTTP service.
  $env:PMV_RUNTIME_PASSWORD = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
  try {
    & "$bin/psql.exe" -X -v ON_ERROR_STOP=1 -f "$repo/tests/database/runtime.sql"
    Check-Exit 'Grant fixture service privileges'
    $env:PMV_RUNTIME_URL = "postgresql://pmv_runtime:$($env:PMV_RUNTIME_PASSWORD)@127.0.0.1:$Port/pmv_restored"
  } finally {
    Remove-Item Env:PMV_RUNTIME_PASSWORD
  }
  if ($Scale) {
    & node "$repo/tests/api/scale.mjs" $runDir
    Check-Exit 'Bounded synthetic discovery and booking workload'
    return
  }
  & "$repo/node_modules/.bin/jest.cmd" --runInBand --runTestsByPath tests/api/platform.spec.cjs
  Check-Exit 'Database-backed API integration'
  & "$repo/node_modules/.bin/prisma.cmd" migrate deploy --config "$repo/prisma.config.ts"
  Check-Exit 'Deploy on populated local development fixture'
  $count = & "$bin/psql.exe" -X -At -v ON_ERROR_STOP=1 -c 'SELECT count(*) FROM profile'
  Check-Exit 'Inspect populated development fixture'
  if ([int]$count -lt 1) { throw 'Missing persisted development profiles' }
  # Model a developer updating a populated checkout from the preceding migration.
  & "$bin/createdb.exe" pmv_upgrade
  Check-Exit 'Create upgrade target'
  $env:PGDATABASE = 'pmv_upgrade'
  $env:DATABASE_URL = "postgresql://${env:PGUSER}:${env:PGPASSWORD}@127.0.0.1:${Port}/pmv_upgrade"
  $prior = Join-Path $runDir 'prior-migrations'
  New-Item -ItemType Directory -Path $prior | Out-Null
  $migrations = Get-ChildItem "$repo/apps/api/prisma/migrations" -Directory | Sort-Object Name
  $migrations | Select-Object -SkipLast 1 | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $prior -Recurse }
  Copy-Item -LiteralPath "$repo/apps/api/prisma/migrations/migration_lock.toml" -Destination $prior
  $configFile = Join-Path $runDir 'prior.config.mjs'
  $schemaPath = (Join-Path $repo 'apps/api/prisma/schema.prisma') | ConvertTo-Json -Compress
  $priorPath = $prior | ConvertTo-Json -Compress
  [IO.File]::WriteAllText($configFile,"export default {schema:$schemaPath,migrations:{path:$priorPath},datasource:{url:process.env.DATABASE_URL}}")
  & "$repo/node_modules/.bin/prisma.cmd" migrate deploy --config $configFile
  Check-Exit 'Deploy preceding development schema'
  & "$bin/psql.exe" -X -v ON_ERROR_STOP=1 -c "WITH a AS (INSERT INTO account(issuer,subject) VALUES ('upgrade-fixture','member') RETURNING id) INSERT INTO profile(account_id,locale) SELECT id,'hi-IN' FROM a"
  Check-Exit 'Seed existing development data'
  & "$repo/node_modules/.bin/prisma.cmd" migrate deploy --config "$repo/prisma.config.ts"
  Check-Exit 'Upgrade populated development schema'
  $kept = & "$bin/psql.exe" -X -At -v ON_ERROR_STOP=1 -c "SELECT locale FROM profile JOIN account ON account.id=profile.account_id WHERE issuer='upgrade-fixture'"
  Check-Exit 'Read existing development data'
  if ($kept -ne 'hi-IN') { throw 'Existing profile changed during migration' }
  Write-Output "Verified migrations and restored constraints in $runDir"
} finally {
  $fixtureKey = Join-Path $runDir 'issuer.key'
  Remove-Item Env:PMV_RUNTIME_URL -ErrorAction SilentlyContinue
  if (Test-Path -LiteralPath $fixtureKey) { Remove-Item -LiteralPath $fixtureKey }
  try {
    if ($started) {
      & "$bin/pg_ctl.exe" -D $cluster -m fast -w stop
      Check-Exit 'Stop fixture cluster'
    }
  } finally {
    foreach ($key in $previous.Keys) { [Environment]::SetEnvironmentVariable($key,$previous[$key]) }
  }
}
