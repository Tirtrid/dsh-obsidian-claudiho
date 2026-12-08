#!/usr/bin/env bash
# dsh-obsidian-claudiho v1.1.2 — устанавливает тему в профиль DeepSeek Harness (macOS / Linux).
# Запуск: bash install.sh [профиль] [--uninstall]
set -euo pipefail

PROFILE="${1:-desktop}"
MODE="${2:-}"
PKG="dsh-obsidian-claudiho"
ID="obsidian-claudiho"
LEGACY_PKG="dsh-deepsea-skin"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DSH="${DSH_HOME:-$HOME/.dsh}"
PLUGIN="$DSH/plugins/$PKG"
PROFILE_DIR="$DSH/profiles/$PROFILE"

if [ ! -d "$PROFILE_DIR" ]; then
  echo "Профиль '$PROFILE' не найден. Есть: $(ls "$DSH/profiles" 2>/dev/null | tr '\n' ' ')"
  exit 1
fi

if [ "$MODE" = "--uninstall" ]; then
  rm -rf "$PLUGIN" "$PROFILE_DIR/node_modules/$PKG"
  node -e '
    const fs=require("fs");const [p,id,pkg]=process.argv.slice(1);
    if(fs.existsSync(p)){
      const re=new RegExp("- insert:\\r?\\n\\s*- id: "+id+"\\r?\\n\\s*name: \""+pkg+"\"\\r?\\n","");
      fs.writeFileSync(p,fs.readFileSync(p,"utf8").replace(re,""));
    }
  ' "$PROFILE_DIR/cordis.patch.yml" "$ID" "$PKG"
  node -e '
    const fs=require("fs");const [p,pkg]=process.argv.slice(1);
    const j=JSON.parse(fs.readFileSync(p,"utf8"));
    if(j.dependencies) delete j.dependencies[pkg];
    fs.writeFileSync(p, JSON.stringify(j,null,2));
  ' "$PROFILE_DIR/package.json" "$PKG"
  echo "$PKG удалён. Перезапусти DeepSeek Harness."
  exit 0
fi

# Clean up legacy dsh-deepsea-skin if present
rm -rf "$DSH/plugins/$LEGACY_PKG" "$PROFILE_DIR/node_modules/$LEGACY_PKG"
node -e '
  const fs=require("fs");const [patchPath,pkgPath,legacy]=process.argv.slice(1);
  if(fs.existsSync(patchPath)){
    const re=new RegExp("- insert:\\r?\\n\\s*- id: deepsea-skin\\r?\\n\\s*name: \""+legacy+"\"\\r?\\n","");
    fs.writeFileSync(patchPath,fs.readFileSync(patchPath,"utf8").replace(re,""));
  }
  if(fs.existsSync(pkgPath)){
    const j=JSON.parse(fs.readFileSync(pkgPath,"utf8"));
    if(j.dependencies) delete j.dependencies[legacy];
    fs.writeFileSync(pkgPath, JSON.stringify(j,null,2));
  }
' "$PROFILE_DIR/cordis.patch.yml" "$PROFILE_DIR/package.json" "$LEGACY_PKG"

rm -rf "$PLUGIN"
mkdir -p "$PLUGIN"
cp -R "$HERE/lib" "$HERE/package.json" "$HERE/LICENSE" "$HERE/NOTICE" "$PLUGIN/" 2>/dev/null || true
[ -f "$HERE/README.md" ] && cp "$HERE/README.md" "$PLUGIN/"

node -e '
  const fs=require("fs"), path=require("path");
  const [prof, plugin, pkg, id] = process.argv.slice(1);
  const pkgPath = path.join(prof, "package.json");
  const j = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  j.dependencies = j.dependencies || {};
  j.dependencies[pkg] = "link:" + plugin;
  fs.writeFileSync(pkgPath, JSON.stringify(j, null, 2));
  const patchPath = path.join(prof, "cordis.patch.yml");
  let patch = fs.existsSync(patchPath) ? fs.readFileSync(patchPath, "utf8") : "";
  if (!patch.includes(pkg)) {
    patch = "- insert:\n    - id: " + id + "\n      name: \"" + pkg + "\"\n" + patch;
    fs.writeFileSync(patchPath, patch);
  }
' "$PROFILE_DIR" "$PLUGIN" "$PKG" "$ID"

mkdir -p "$PROFILE_DIR/node_modules"
rm -rf "$PROFILE_DIR/node_modules/$PKG"
ln -s "$PLUGIN" "$PROFILE_DIR/node_modules/$PKG"

echo "dsh-obsidian-claudiho v1.1.2 установлен в профиль '$PROFILE'. Перезапусти DeepSeek Harness."
