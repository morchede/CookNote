# H3 - vérification de l'historique Git (PowerShell). À lancer à la racine du dépôt, après `git fetch --all`.
$ErrorActionPreference = 'Stop'
$problems = 0

Write-Host "`n== 1. Contributeurs (les deux noms doivent apparaître) ==" -ForegroundColor Cyan
git shortlog -sn --all --no-merges

Write-Host "`n== 2. Jours avec au moins un commit, par personne ==" -ForegroundColor Cyan
$rows = git log --all --no-merges --date=short --pretty=format:'%an|%ad'
$rows | Group-Object { ($_ -split '\|')[0] } | ForEach-Object {
  $days = $_.Group | ForEach-Object { ($_ -split '\|')[1] } | Sort-Object -Unique
  Write-Host ("{0} : {1} jour(s) -> {2}" -f $_.Name, $days.Count, ($days -join ', '))
}

Write-Host "`n== 3. Messages qui ne respectent pas Conventional Commits ==" -ForegroundColor Cyan
$pattern = '^(feat|fix|refactor|style|docs|chore|test|build|ci|perf)(\([^)]+\))?: .+'
$bad = git log --all --no-merges --pretty=format:'%h|%an|%s' | Where-Object { (($_ -split '\|', 3)[2]) -notmatch $pattern }
if ($bad) { $bad | ForEach-Object { Write-Host "  $_" -ForegroundColor Red }; $problems++ } else { Write-Host "  OK" -ForegroundColor Green }

Write-Host "`n== 4. Messages interdits (update / final / wip) ==" -ForegroundColor Cyan
$banned = git log --all --no-merges --pretty=format:'%h|%an|%s' | Where-Object { (($_ -split '\|', 3)[2]) -match '(?i)(^|\s)(update|final|wip)\s*$' }
if ($banned) { $banned | ForEach-Object { Write-Host "  $_" -ForegroundColor Red }; $problems++ } else { Write-Host "  OK" -ForegroundColor Green }

Write-Host "`n== 5. Branches de fonctionnalité fusionnées dans main ==" -ForegroundColor Cyan
git branch -r --merged origin/main | Where-Object { $_ -notmatch 'HEAD|origin/main' }
Write-Host "`n   Branches NON fusionnées (les branches test/... ne doivent jamais l'être) :"
git branch -r --no-merged origin/main | Where-Object { $_ -notmatch 'HEAD' }

Write-Host "`n== 6. Fichiers interdits suivis par Git ==" -ForegroundColor Cyan
$forbidden = git ls-files | Where-Object { $_ -match '(^|/)node_modules/|\.keystore$|(^|/)\.env$|android/app/build/|android/build/|(^|/)\.gradle/|(^|/)Pods/' } | Where-Object { $_ -notmatch 'debug\.keystore$' }
if ($forbidden) { $forbidden | ForEach-Object { Write-Host "  $_" -ForegroundColor Red }; $problems++ } else { Write-Host "  OK (debug.keystore, la clé de debug publique du modèle, est tolérée)" -ForegroundColor Green }

Write-Host "`n== 7. Historique concentré sur les derniers jours ? ==" -ForegroundColor Cyan
$perDay = git log --all --no-merges --date=short --pretty=format:'%ad' | Group-Object | Sort-Object Name
$perDay | ForEach-Object { Write-Host ("  {0} : {1} commit(s)" -f $_.Name, $_.Count) }

Write-Host "`n== 8. Graphe (aperçu) ==" -ForegroundColor Cyan
git log --oneline --graph --all -n 25

if ($problems -gt 0) { Write-Host "`n$problems point(s) à corriger (sans réécrire l'historique : ajoutez de nouveaux commits)." -ForegroundColor Yellow; exit 1 }
Write-Host "`nVérification terminée sans problème." -ForegroundColor Green
