"""Extrai o preço anual do gás das fontes congeladas para data/gas-prices.json.

Uso: python scripts/gas-preco-build/extrai.py "<caminho de Fontes de Dados>"
  eu  = Energy Institute 2026, aba "Gas Prices", coluna Netherlands TTF
  jkm = Energy Institute 2026, aba "Gas Prices", coluna Japan Korea Marker (Platts JKM)
  hh  = EIA RNGWHHDd.xlsx (diário), média das médias mensais de cada ano (o arquivo tem muitos
        dias sem cotação antes de 2007; a média direta dos dias pesaria mais os meses completos)
O último ano da EIA, se incompleto, entra só com os meses fechados e sai marcado em "hh_parcial".
"""
import datetime, json, pathlib, sys
import openpyxl

base = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parents[2] / "data" / "gas-prices.json"

wb = openpyxl.load_workbook(base / "ei/EI-Stats-Review-ALL-data.xlsx", read_only=True, data_only=True)
rows = list(wb["Gas Prices "].iter_rows(values_only=True))
head = next(r for r in rows if any(isinstance(c, str) and "Netherlands TTF" in c for c in r))
col = lambda t: next(i for i, c in enumerate(head) if isinstance(c, str) and t in c)
cols = {"eu": col("Netherlands TTF"), "jkm": col("Platts JKM")}
res = {"eu": {}, "jkm": {}, "hh": {}}
for r in rows:
    if isinstance(r[0], int) and 1980 < r[0] < 2100:
        for k, i in cols.items():
            if isinstance(r[i], (int, float)):
                res[k][str(r[0])] = round(r[i] + 1e-9, 2)

wb = openpyxl.load_workbook(base / "eia/precos-diarios/RNGWHHDd.xlsx", read_only=True, data_only=True)
days = {}
last = None
for r in wb["Data 1"].iter_rows(values_only=True):
    if isinstance(r[0], datetime.datetime) and isinstance(r[1], (int, float)):
        days.setdefault(r[0].year, {}).setdefault(r[0].month, []).append(r[1])
        last = r[0].date()
parcial = None
for y, months in sorted(days.items()):
    if y == last.year and (last.month, last.day) < (12, 24):
        months = {m: v for m, v in months.items() if m < last.month}
        parcial = {"ano": y, "ate_mes": max(months), "arquivo_ate": last.isoformat()}
    else:
        falta = sorted(set(range(1, 13)) - set(months))
        assert falta == ([3] if y == 2004 else []), f"Henry Hub {y}: faltam os meses {falta}"  # o arquivo não traz março de 2004
    means = [sum(v) / len(v) for v in months.values()]
    res["hh"][str(y)] = round(sum(means) / len(means) + 1e-9, 2)

doc = {
    "unidade": "US$/MMBtu, média anual",
    "fontes": {
        "eu": "Energy Institute, Statistical Review of World Energy 2026, aba Gas Prices, Netherlands TTF",
        "jkm": "Energy Institute, Statistical Review of World Energy 2026, aba Gas Prices, Japan Korea Marker (Platts JKM)",
        "hh": "EIA, Henry Hub Natural Gas Spot Price (RNGWHHD), média das médias mensais das cotações diárias",
    },
    "hh_parcial": parcial,
    **res,
}
out.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
for k in ("eu", "jkm", "hh"):
    ys = sorted(res[k]); print(k, ys[0], ys[-1], res[k])
print(doc["hh_parcial"])
