# Extrai do Energy Institute (Statistical Review 2026) as séries de produção que o atlas usa.
# Uso: python scripts/world-build/ei_extrai_prod.py [caminho do EI-Stats-Review-ALL-data.xlsx]
# Grava scripts/world-build/ei_prod.json: {oil: {país: {ano: kbpd}}, gas: {país: {ano: bcm}}, bio: {...kboed}}.
# Cada ano é lido só na PRIMEIRA coluna com aquele cabeçalho (as colunas de crescimento repetem o ano).
import sys, json, os, openpyxl
here = os.path.dirname(os.path.abspath(__file__))
xl = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "..", "..", "..", "EI-Stats-Review-ALL-data.xlsx")
wb = openpyxl.load_workbook(xl, read_only=True, data_only=True)
def aba(nome):
    rows = list(wb[nome].iter_rows(values_only=True))
    h = rows[2]; cols = {}
    for j, y in enumerate(h):
        if isinstance(y, int) and y not in cols: cols[y] = j
    out = {}
    for r in rows[3:]:
        n = r[0]
        if not n or not isinstance(n, str): continue
        n = n.strip()
        if n.startswith(("Source", "*", "^", "#", "Note")): continue
        if n in out: continue
        s = {y: r[j] for y, j in cols.items() if j < len(r) and isinstance(r[j], (int, float))}
        if s: out[n] = {str(y): v for y, v in s.items()}
    return out
res = {"fonte": "Energy Institute, Statistical Review of World Energy 2026",
       "oil": aba("Oil Production - barrels"), "gas": aba("Gas Production - Bcm"), "bio": aba("Biofuels production - kboed")}
json.dump(res, open(os.path.join(here, "ei_prod.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print({k: len(v) for k, v in res.items() if isinstance(v, dict)})
for p in ("US", "Russian Federation", "Brazil", "Oman", "Bahrain", "Total World"):
    print(p, res["oil"].get(p, {}).get("2025"), res["gas"].get(p, {}).get("2025"))
