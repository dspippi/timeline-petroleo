# Extrai da planilha do Energy Institute (Statistical Review of World Energy 2026) o que o atlas usa em comércio.
# Uso: python ei_extrai.py [caminho do EI-Stats-Review-ALL-data.xlsx]   -> grava ei_comercio.json (este sim vai no git)
import sys, json, openpyxl, os
here = os.path.dirname(os.path.abspath(__file__))
xl = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "..", "..", "..", "EI-Stats-Review-ALL-data.xlsx")
wb = openpyxl.load_workbook(xl, read_only=True, data_only=True)
PT = {"Belgium":"Bélgica","France":"França","Italy":"Itália","Spain":"Espanha","Turkey":"Turquia","United Kingdom":"Reino Unido","Egypt":"Egito","Kuwait":"Kuwait",
 "United Arab Emirates":"Emirados Árabes","China":"China","India":"Índia","Japan":"Japão","Malaysia":"Malásia","Pakistan":"Paquistão","Singapore":"Singapura",
 "South Korea":"Coreia do Sul","Taiwan":"Taiwan","Thailand":"Tailândia","Iran":"Irã","Qatar":"Catar","Oman":"Omã","Brazil":"Brasil","Argentina":"Argentina","Chile":"Chile",
 "US":"Estados Unidos","South Africa":"África do Sul","Australia":"Austrália","Belarus":"Belarus","Kazakhstan":"Cazaquistão","Russian Federation":"Rússia","Canada":"Canadá","Mexico":"México"}
FOCO = {"Oman":"om","Qatar":"qa","United Arab Emirates":"ae","Iran":"ir","Kuwait":"kw"}
exp, imp = {}, {}
def matriz(nome, fim_tag):
    rows = list(wb[nome].iter_rows(values_only=True))
    hi = next(i for i, r in enumerate(rows) if r[0] and str(r[0]).strip() == "To")
    cols = [str(c).strip() if c else "" for c in rows[hi]]
    for r in rows[hi + 1:]:
        d = str(r[0]).strip() if r[0] else ""
        if d.startswith("Total exports"): break
        if d not in PT: continue  # só países; agregados e "Other ..." ficam de fora
        for j, c in enumerate(cols):
            if c in FOCO and isinstance(r[j], (int, float)) and r[j] >= 0.05:
                k = FOCO[c]; exp.setdefault(k, {}); exp[k][PT[d]] = round(exp[k].get(PT[d], 0) + r[j], 2)
            if d in FOCO and c in PT and c != d and isinstance(r[j], (int, float)) and r[j] >= 0.05:
                k = FOCO[d]; imp.setdefault(k, {}); imp[k][PT[c]] = round(imp[k].get(PT[c], 0) + r[j], 2)
matriz("Gas trade 2025 - LNG", "LNG")
matriz("Gas trade 2025 - pipeline", "duto")
for D in (exp, imp):
    for k in D: D[k] = dict(sorted(D[k].items(), key=lambda e: -e[1]))
# exportações de petróleo da Arábia Saudita (crude + derivados), kbpd, 1980-2025
rows = list(wb["Oil trade movements"].iter_rows(values_only=True))
h = next(r for r in rows if r[0] == "Thousand barrels daily")
sa = {}
for r in rows:
    if r[0] == "Saudi Arabia":
        for j, y in enumerate(h):
            if isinstance(y, int) and isinstance(r[j], (int, float)): sa[y] = round(r[j])
        break
json.dump({"fonte": "Energy Institute, Statistical Review of World Energy 2026 (abas 'Gas trade 2025 - LNG', 'Gas trade 2025 - pipeline', 'Oil trade movements')",
           "gas2025_exp_bcm": exp, "gas2025_imp_bcm": imp, "sa_oil_exp_kbpd": sa},
          open(os.path.join(here, "ei_comercio.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print({k: round(sum(v.values()), 1) for k, v in exp.items()}, "imp:", {k: round(sum(v.values()), 1) for k, v in imp.items()}, "sa:", len(sa), "anos")
