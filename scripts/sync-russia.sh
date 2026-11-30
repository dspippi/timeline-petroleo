#!/bin/bash
# Copia o painel da pasta "Geopolítica da Rússia" para public/atlas-russia/.
# Uso: scripts/sync-russia.sh "/caminho/para/Geopolítica da Rússia"
# Não copia a pasta "arquivos de apoio" nem planilhas (.xlsx, .xls, .csv): ficam só no computador.
set -e
SRC="${1:?informe a pasta do painel}"
DEST="$(cd "$(dirname "$0")/.." && pwd)/public/atlas-russia"
rm -rf "$DEST" && mkdir -p "$DEST"
cd "$SRC"
for f in *; do
  case "$f" in iniciar.bat|iniciar.sh|LEIA-ME.txt|"arquivos de apoio"|*.xlsx|*.xls|*.csv) continue;; esac
  cp -r "$f" "$DEST/"
done
echo "Painel copiado para $DEST"
