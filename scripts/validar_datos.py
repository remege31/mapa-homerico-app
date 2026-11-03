import json, glob, re, sys, collections
ROOT = 'public/data'
PIN = {'asentamiento','lugar_sagrado','escenario','montania','rio','cueva','mar'}
STATUS = {'historico','semi-legendario','mitico'}
TYPES = {'place','territory','nature'}
CORP = {'iliada','odisea'}
IMP = {'primario','secundario','terciario'}
idx = json.load(open(f'{ROOT}/index.json'))
files = {f.split('/')[-1][:-5] for f in glob.glob(f'{ROOT}/*.json') if not f.endswith('index.json')} - {"example-place"}  # plantilla del motor, fuera de index.json
err = []
for i in idx:
    if i not in files: err.append(f'index lista {i} pero no existe el archivo')
for i in files - set(idx):
    err.append(f'{i}.json no está en index.json')
for fid in sorted(files):
    d = json.load(open(f'{ROOT}/{fid}.json'))
    def e(m): err.append(f'{fid}: {m}')
    if d.get('id') != fid: e(f"id '{d.get('id')}' != nombre de archivo")
    if d.get('type') not in TYPES: e(f"type inválido {d.get('type')}")
    if d.get('pinType') not in PIN: e(f"pinType inválido {d.get('pinType')}")
    if d.get('status') is not None and d['status'] not in STATUS: e(f"status inválido {d['status']}")
    if d.get('importance') is not None and d['importance'] not in IMP: e(f"importance inválida {d['importance']}")
    for c in d.get('corpora', []):
        if c not in CORP: e(f'corpus inválido {c}')
    lat, lng = d.get('lat'), d.get('lng')
    if not (isinstance(lat,(int,float)) and isinstance(lng,(int,float))): e('lat/lng no numéricos')
    elif not (20 <= lat <= 45 and 10 <= lng <= 35): e(f'coordenadas fuera del rango esperado ({lat},{lng})')
    if 'pleiades_id' in d and not re.fullmatch(r'\d+', str(d['pleiades_id'])): e('pleiades_id no numérico')
    if d.get('status') == 'mitico' and 'pleiades_id' in d: e('lugar mítico con pleiades_id')
    if d.get('type') == 'place':
        ps = d.get('passages', [])
        if not ps: e('sin passages')
        for p in ps:
            if not p.get('ref') or not p.get('translator') or not p.get('quote'): e('passage incompleto')
    if 'PENDIENTE' in json.dumps(d, ensure_ascii=False): e('contiene PENDIENTE')
print(f'{len(files)} fichas, {len(idx)} en index.json')
print(collections.Counter(json.load(open(f'{ROOT}/{f}.json')).get('status') for f in files))
print('\n'.join(err) if err else 'OK: sin errores')
sys.exit(1 if err else 0)
