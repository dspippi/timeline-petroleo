#!/bin/bash
# Copia o painel da pasta "Geopolítica da Rússia" para public/atlas-russia/.
# Uso: scripts/sync-russia.sh "/caminho/para/Geopolítica da Rússia"
set -e
SRC="${1:?informe a pasta do painel}"
DEST="$(cd "$(dirname "$0")/.." && pwd)/public/atlas-russia"
rm -rf "$DEST" && mkdir -p "$DEST"
cd "$SRC"
for f in *; do
  case "$f" in iniciar.bat|iniciar.sh|LEIA-ME.txt) continue;; esac
  cp -r "$f" "$DEST/"
done
echo "Painel copiado para $DEST"
