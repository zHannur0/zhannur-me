"""Extract the project mock-ups from design/personal-site.pen into src/data/mocks.json.

Run from the repo root:  python3 scripts/extract-mocks.py
Re-run whenever the mock-ups change in Pencil.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
pen = json.loads((ROOT / 'design/personal-site.pen').read_text())
GRID = 'Home / Desktop / Projects A — Grid / Dark'
MOCKS = {'Mock kami': 'kami', 'Mock zerde': 'zerde', 'Mock digis': 'digis',
         'Mock glob': 'glob', 'Mock akv': 'akv', 'Mock gh': 'gh'}
VARS = {'$font-mono': 'mono', '$font-sans': 'sans'}

def find(n, name):
    if isinstance(n, dict):
        if n.get('name') == name: return n
        n = n.get('children') or []
    for c in n if isinstance(n, list) else []:
        r = find(c, name)
        if r: return r

def pad(p):
    if p is None: return None
    if isinstance(p, (int, float)): return [p, p]
    return p

def is_nda_badge(n):
    # the lock + "NDA" pill on the Globerce mock-up is left out on purpose
    return any(c.get('content') == 'NDA' for c in n.get('children', []) or [])

def conv(n):
    t = n.get('type')
    o = {'t': t}
    for k_in, k_out in [('x','x'),('y','y'),('width','w'),('height','h'),('fill','fill'),
                        ('cornerRadius','r'),('stroke','stroke'),('strokeWidth','sw'),
                        ('content','text'),('fontSize','size'),('icon','icon'),('gap','gap'),('opacity','opacity')]:
        if k_in in n: o[k_out] = n[k_in]
    if 'fontFamily' in n: o['font'] = VARS.get(n['fontFamily'], 'sans')
    if n.get('effect', {}).get('type') == 'blur': o['blur'] = n['effect']['radius']
    if 'padding' in n: o['pad'] = pad(n['padding'])
    if t == 'frame':
        o['auto'] = n.get('layout') != 'none'  # auto-layout (flex row) vs absolute children
        o['children'] = [conv(c) for c in n.get('children', []) if c.get('enabled', True) and not is_nda_badge(c)]
    return o

grid = find(pen['children'], GRID)
out = {}
for name, key in MOCKS.items():
    m = find(grid, name)
    out[key] = conv(m)

dest = ROOT / 'src/data/mocks.json'
dest.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print(f'wrote {dest.relative_to(ROOT)} ({dest.stat().st_size} bytes)')
