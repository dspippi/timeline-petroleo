#!/bin/bash
# Copia o painel da pasta "Geopolítica da Rússia" para public/atlas-russia/.
# Uso: scripts/sync-russia.sh "/caminho/para/Geopolítica da Rússia"
set -e
SRC="${1:?informe a pasta do painel}"
DEST="$(cd "$(dirname "$0")/.." && pwd)/public/atlas-russia"
rm -rf "$DEST" && mkdir -p "$DEST"
cd "$SRC"
cp -r index.html data.js ml.js ml_fonts.js portraits.js rel.json hist_hi.json world_hi.json world_prod.json vendor base_*.json "$DEST/"
echo "Painel copiado para $DEST"
