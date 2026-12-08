# dsh-obsidian-claudiho v1.2.0 — ставит тему-плагин в профиль DeepSeek Harness.
# Запуск:  powershell -ExecutionPolicy Bypass -File install.ps1
# Параметры: -Profile desktop (по умолчанию)  -DshHome <путь>  -Uninstall

param(
  [string]$Profile = "desktop",
  [string]$DshHome = $env:USERPROFILE,
  [switch]$Uninstall
)

$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$pkgName = "dsh-obsidian-claudiho"
$legacyPkg = "dsh-deepsea-skin"
$dshRoot = Join-Path $DshHome ".dsh"
$pluginDir = Join-Path $dshRoot "plugins\$pkgName"
$profileDir = Join-Path $dshRoot "profiles\$Profile"

if (-not (Test-Path $profileDir)) {
  $found = Get-ChildItem (Join-Path $dshRoot "profiles") -Directory -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name
  throw "Профиль '$Profile' не найден. Есть: $($found -join ', '). Запусти с -Profile <имя>."
}

$patchPath = Join-Path $profileDir "cordis.patch.yml"
$pkgPath = Join-Path $profileDir "package.json"
$linkPath = Join-Path $profileDir "node_modules\$pkgName"
$legacyLink = Join-Path $profileDir "node_modules\$legacyPkg"
$legacyPlugin = Join-Path $dshRoot "plugins\$legacyPkg"

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Remove-PatchAndDep([string]$nameToRemove, [string]$idToRemove) {
  if (Test-Path $patchPath) {
    $t = Get-Content $patchPath -Raw
    $t = [regex]::Replace($t, "(?m)^- insert:\r?\n\s*- id: $([regex]::Escape($idToRemove))\r?\n\s*name: `"$([regex]::Escape($nameToRemove))`"\r?\n", "")
    [IO.File]::WriteAllText($patchPath, $t, $utf8NoBom)
  }
  if (Test-Path $pkgPath) {
    $j = Get-Content $pkgPath -Raw | ConvertFrom-Json
    if ($j.dependencies -and $j.dependencies.PSObject.Properties[$nameToRemove]) {
      $j.dependencies.PSObject.Properties.Remove($nameToRemove)
      [IO.File]::WriteAllText($pkgPath, ($j | ConvertTo-Json -Depth 30), $utf8NoBom)
    }
  }
}

if ($Uninstall) {
  if (Test-Path $linkPath) { (Get-Item $linkPath).Delete() }
  Remove-PatchAndDep $pkgName "obsidian-claudiho"
  Remove-Item $pluginDir -Recurse -Force -ErrorAction SilentlyContinue
  Write-Host "$pkgName удалён. Перезапусти DeepSeek Harness." -ForegroundColor Yellow
  exit 0
}

# Remove legacy dsh-deepsea-skin entry cleanly to prevent duplicate skin loading
if (Test-Path $legacyLink) {
  $item = Get-Item $legacyLink -Force
  if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { $item.Delete() }
  else { Remove-Item $legacyLink -Recurse -Force }
}
Remove-PatchAndDep $legacyPkg "deepsea-skin"
if (Test-Path $legacyPlugin) { Remove-Item $legacyPlugin -Recurse -Force -ErrorAction SilentlyContinue }

# Remove stale link/junction before updating
if (Test-Path $linkPath) {
  $item = Get-Item $linkPath -Force
  if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { $item.Delete() }
  else { Remove-Item $linkPath -Recurse -Force }
}

New-Item -ItemType Directory -Force $pluginDir | Out-Null
foreach ($item in @("lib", "package.json", "LICENSE", "NOTICE", "README.md")) {
  $from = Join-Path $here $item
  $dst = Join-Path $pluginDir $item
  if (Test-Path $from) {
    if ((Test-Path $dst) -and (Get-Item $from).PSIsContainer) {
      Remove-Item $dst -Recurse -Force
    }
    Copy-Item $from $dst -Recurse -Force
  }
}

$j = Get-Content $pkgPath -Raw | ConvertFrom-Json
if (-not $j.PSObject.Properties["dependencies"]) {
  $j | Add-Member -NotePropertyName dependencies -NotePropertyValue ([pscustomobject]@{})
}
$target = "link:" + ($pluginDir -replace '\\', '/')
$j.dependencies | Add-Member -NotePropertyName $pkgName -NotePropertyValue $target -Force
[IO.File]::WriteAllText($pkgPath, ($j | ConvertTo-Json -Depth 30), $utf8NoBom)

$patch = if (Test-Path $patchPath) { Get-Content $patchPath -Raw } else { "" }
if ($patch -notmatch [regex]::Escape($pkgName)) {
  $entry = "- insert:`n    - id: obsidian-claudiho`n      name: `"$pkgName`"`n"
  [IO.File]::WriteAllText($patchPath, ($entry + $patch), $utf8NoBom)
}

New-Item -ItemType Directory -Force (Split-Path $linkPath) | Out-Null
New-Item -ItemType Junction -Path $linkPath -Target $pluginDir | Out-Null

Write-Host "dsh-obsidian-claudiho v1.2.0 установлен в профиль '$Profile'." -ForegroundColor Green
Write-Host "Плагин: $pluginDir"
Write-Host "Перезапусти DeepSeek Harness. Профиль -> «Обои»."
