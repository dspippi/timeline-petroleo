"""Extrai das fontes congeladas o que o comércio dos atlas usa e grava dados.json.

Lê: BACI 202601 (CSV filtrado 2709/2710/2711), Energy Institute 2026 (planilha), ANP (comércio exterior) e JODI (só validação).
Uso: python -I scripts/ingest/baci/extrai.py "<pasta Fontes de Dados>"
A pasta de origem é somente leitura. dados.json traz o hash de cada arquivo lido (manifesto).
"""
import csv, glob, hashlib, json, os, sys, unicodedata
from collections import defaultdict as D
import openpyxl

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dados.json')
B = os.path.join(SRC, 'baci', 'BACI_HS92_V202601')
F_BACI = os.path.join(B, 'baci_energia_2709_2710_2711.csv')
F_CC = os.path.join(B, 'country_codes_V202601.csv')
F_EI = os.path.join(SRC, 'ei', 'EI-Stats-Review-ALL-data.xlsx')
F_ANP = os.path.join(SRC, 'anp', 'comercio-exterior', 'importacoes-exportacoes-petroleo-2000-2025.csv')
F_JODI = sorted(glob.glob(os.path.join(SRC, 'jodi', 'primary', '*.csv')))

def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

manifest = {os.path.relpath(p, SRC).replace('\\', '/'): sha(p) for p in [F_BACI, F_CC, F_EI, F_ANP] + F_JODI}
iso = {int(r['country_code']): r['country_iso3'] for r in csv.DictReader(open(F_CC, encoding='utf-8'))}
iso2 = {r['country_iso3']: r['country_iso2'] for r in csv.DictReader(open(F_CC, encoding='utf-8'))}
FOCO = ['BRA', 'USA', 'RUS', 'SAU', 'IRN', 'IRQ', 'KWT', 'ARE', 'QAT', 'OMN', 'BHR']
K = {'270900': 'o', '271000': 'd', '271111': 'l', '271121': 'p'}
acc = {c: {k: {'x': D(lambda: D(float)), 'm': D(lambda: D(float))} for k in K.values()} for c in FOCO}
for r in csv.DictReader(open(F_BACI)):
    k = K.get(r['k']); q = r['q'].strip()
    if not k or q in ('', 'NA'): continue
    q = float(q); i = iso.get(int(r['i'])); j = iso.get(int(r['j'])); t = r['t']
    if i in acc: acc[i][k]['x'][t][j] += q
    if j in acc: acc[j][k]['m'][t][i] += q
baci = {}
for c in FOCO:
    baci[c] = {}
    for k, d in acc[c].items():
        baci[c][k] = {}
        for s, ys in d.items():
            baci[c][k][s] = {}
            for y, ps in sorted(ys.items()):
                tot = sum(ps.values())
                if tot <= 0: continue
                keep = {p: round(v) for p, v in sorted(ps.items(), key=lambda a: (-a[1], a[0])) if v >= tot * 0.001}
                baci[c][k][s][y] = {'t': round(tot), 'p': keep}

wb = openpyxl.load_workbook(F_EI, read_only=True, data_only=True)
def rows(name): return [list(r) for r in wb[name].iter_rows(values_only=True)]
def num(x): return float(x) if isinstance(x, (int, float)) else 0.0
def clean(s): return ' '.join(str(s or '').split())
ei = {'oil2425': {}, 'interarea2025': {'crude': {}, 'product': {}}, 'oilTotalExports': {}, 'gasTrade': {}, 'lngExports': {}, 'lngImports': {}, 'gas2025': {}}
R = rows('Oil - Trade movements in 24-25'); on = False
for r in R:
    if clean(r[0]) == 'Thousand barrels daily': on = True; continue
    if on and isinstance(r[1], (int, float)):
        ei['oil2425'][clean(r[0])] = {'2024': {'oi': round(num(r[1]), 1), 'di': round(num(r[2]), 1), 'oe': round(num(r[3]), 1), 'de': round(num(r[4]), 1)},
                                     '2025': {'oi': round(num(r[5]), 1), 'di': round(num(r[6]), 1), 'oe': round(num(r[7]), 1), 'de': round(num(r[8]), 1)}}
# A aba se chama "Inter-area movements" e o título diz 2024, mas os totais são os de 2025 (conferido abaixo).
R = rows('Oil - Inter-area movements'); kind = None; cols = None
for r in R:
    h = clean(r[0])
    if h.startswith('Crude (million'): kind = 'crude'; cols = [clean(x) for x in r[1:16]]; continue
    if h.startswith('Product (million'): kind = 'product'; continue
    if kind and h and h not in ('From',) and isinstance(r[1], (int, float)):
        ei['interarea2025'][kind][h] = {cols[n]: round(num(r[n + 1]), 3) for n in range(15) if num(r[n + 1]) > 0}
        ei['interarea2025'][kind][h]['_total'] = round(num(r[16]), 3)
assert abs(ei['interarea2025']['crude']['Iraq']['_total'] - 179.1) < 0.2, 'inter-area não é 2025'
R = rows('Oil trade movements'); yrs = R[2]; sec = None
for r in R:
    h = clean(r[0])
    if h in ('Imports', 'Exports'): sec = h; continue
    if sec == 'Exports' and h in ('US', 'Russia', 'Saudi Arabia', 'Canada', 'Mexico'):
        ei['oilTotalExports'][h] = {str(y): round(num(v), 1) for y, v in zip(yrs, r) if isinstance(y, int) and isinstance(v, (int, float))}
R = rows('Gas - Trade movements'); yrs = R[2]; blk = None
for r in R:
    h = clean(r[0])
    if h and all(x in (None, '') for x in r[1:6]): blk = h; continue
    if blk in ('US', 'Brazil', 'Russian Federation') and h.startswith(('Pipeline', 'LNG', 'Total')):
        ei['gasTrade'].setdefault(blk, {})[h.rstrip('*')] = {str(y): round(num(v), 3) for y, v in zip(yrs, r) if isinstance(y, int) and 2000 <= y <= 2025}
for sheet, key in (('Gas - LNG exports bcm', 'lngExports'), ('Gas - LNG imports bcm', 'lngImports')):
    R = rows(sheet); yrs = R[2]
    for r in R[3:]:
        h = clean(r[0])
        if h and isinstance(r[1], (int, float)):
            ei[key][h] = {str(y): round(num(v), 3) for y, v in zip(yrs, r) if isinstance(y, int) and 2000 <= y <= 2025}
for sheet, key in (('Gas trade 2025 - LNG', 'lng'), ('Gas trade 2025 - pipeline', 'pipe')):
    R = rows(sheet); out = {}
    if key == 'lng': cols = [clean((R[2][n] or '') + ' ' + (R[3][n] or '')) for n in range(1, 23)]; body = R[4:]
    else: cols = [clean(x) for x in R[2][1:22]]; body = R[3:]
    for r in body:
        h = clean(r[0])
        if h and isinstance(r[1], (int, float)):
            out[h] = {cols[n]: round(num(r[n + 1]), 2) for n in range(len(cols)) if num(r[n + 1]) >= 0.05}
    ei['gas2025'][key] = out

anp = {'oe': D(float), 'oi': D(float)}
for r in csv.DictReader(open(F_ANP, encoding='utf-8-sig'), delimiter=';'):
    if clean(r['PRODUTO']) != 'PETRÓLEO': continue
    op = unicodedata.normalize('NFKD', r['OPERAÇÃO COMERCIAL']).encode('ascii', 'ignore').decode()
    k = 'oe' if op.startswith('EXPORT') else 'oi'
    v = r['IMPORTADO / EXPORTADO'].strip().replace('.', '').replace(',', '.')
    anp[k][r['ANO']] += float(v or 0)

J = {'BR': 'BRA', 'US': 'USA', 'RU': 'RUS', 'SA': 'SAU', 'IR': 'IRN', 'IQ': 'IRQ', 'KW': 'KWT', 'AE': 'ARE', 'QA': 'QAT', 'OM': 'OMN', 'BH': 'BHR'}
js = D(float); jn = D(int)
for f in F_JODI:
    for r in csv.DictReader(open(f)):
        if r['ENERGY_PRODUCT'] == 'CRUDEOIL' and r['UNIT_MEASURE'] == 'KBD' and r['FLOW_BREAKDOWN'] in ('TOTEXPSB', 'TOTIMPSB') and r['REF_AREA'] in J:
            try: v = float(r['OBS_VALUE'])
            except ValueError: continue
            key = (J[r['REF_AREA']], 'oe' if r['FLOW_BREAKDOWN'] == 'TOTEXPSB' else 'oi', r['TIME_PERIOD'][:4])
            js[key] += v; jn[key] += 1
jodi = {}
for (c, k, y), v in sorted(js.items()):
    if jn[(c, k, y)] == 12: jodi.setdefault(c, {}).setdefault(k, {})[y] = round(v / 12)

out = {'versao': {'baci': '202601 (HS92)', 'ei': 'Statistical Review 2026', 'baixado': '2026-12-15'}, 'sha256': manifest, 'iso2': iso2,
       'baci': baci, 'ei': ei, 'anp_volume': {k: {y: round(v) for y, v in sorted(d.items())} for k, d in anp.items()}, 'jodi': jodi}
with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    json.dump(out, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True); f.write('\n')
print('ok', os.path.getsize(OUT) // 1024, 'KB')
print('ANP oe', out['anp_volume']['oe']); print('ANP oi', out['anp_volume']['oi'])
print('2425', {k: v['2024'] for k, v in ei['oil2425'].items() if k in ('US', 'Russia', 'Saudi Arabia', 'Iraq', 'Kuwait', 'United Arab Emirates')})
print('gasTrade', {k: list(v) for k, v in ei['gasTrade'].items()}, 'lngX', list(ei['lngExports']), 'lngM', list(ei['lngImports']))
