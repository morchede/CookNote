# H4 - audit qualité (PowerShell). Chaque bloc doit afficher "OK".
$ErrorActionPreference = 'Stop'
$failed = $false

function Check($title, $matches) {
  if ($matches) { Write-Host "ECHEC : $title" -ForegroundColor Red; $matches | ForEach-Object { Write-Host "  $($_.Path):$($_.LineNumber): $($_.Line.Trim())" }; $script:failed = $true }
  else { Write-Host "OK    : $title" -ForegroundColor Green }
}

$files = Get-ChildItem -Recurse -Include *.ts,*.tsx src, App.tsx

Check "aucun fetch / axios / any / @ts-ignore" ($files | Select-String -Pattern 'fetch\(|axios|: any\b|as any\b|<any>|@ts-ignore')
Check "MMKV importé uniquement dans store/storage.ts" ($files | Select-String -Pattern 'react-native-mmkv' | Where-Object { $_.Path -notmatch 'store[\\/]storage\.ts$' })
Check "recipes.json lu uniquement dans repositories/" ($files | Select-String -Pattern 'recipes\.json' | Where-Object { $_.Path -notmatch 'repositories[\\/]' })
Check "aucun écran/composant n'importe le storage ni le repository" (Get-ChildItem -Recurse -Include *.tsx src\screens, src\components | Select-String -Pattern "store/storage|repositories/")

if ($failed) { exit 1 } else { Write-Host "`nAudit réussi." -ForegroundColor Green }
