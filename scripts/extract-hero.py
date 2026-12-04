"""Extract the hero snapshot cards from design/personal-site.pen into src/data/hero-cards.json.

Run from the repo root:  python3 scripts/extract-hero.py
Re-run whenever the hero cards change in Pencil. Caption copy lives in src/data/site.ts.

For each card it stores the start position (frame "1 Start") and the position it
drifts to (frame "2 Scrolling"), plus the card's visual as a node tree.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
pen = json.loads((ROOT / 'design/personal-site.pen').read_text())
FRAMES = {
    'desktop': ('iI4oR', 'U96oWK', [1440, 900]),
    'mobile': ('YCsDS', 'o646kW', [390, 844]),
}
VARS = {'$font-mono': 'mono', '$font-sans': 'sans'}
VISUAL = 'IZqoU'  # "Visual" child of the Snapshot Card component
BASE = 240        # component width; captions scale with width / BASE


def by_id(n, id_):
    if isinstance(n, dict):
        if n.get('id') == id_: return n
        n = n.get('children') or []
    for c in n if isinstance(n, list) else []:
        r = by_id(c, id_)
        if r: return r


def pad(p):
    if p is None: return None
    if isinstance(p, (int, float)): return [p, p]
    return p


def rnd(v):
    return round(v, 2) if isinstance(v, float) else v


def conv(n):
    t = n.get('type')
    o = {'t': t}
    for k_in, k_out in [('x','x'),('y','y'),('width','w'),('height','h'),('fill','fill'),
                        ('cornerRadius','r'),('stroke','stroke'),('strokeWidth','sw'),
                        ('content','text'),('fontSize','size'),('icon','icon'),('gap','gap'),('opacity','opacity')]:
        if k_in in n: o[k_out] = rnd(n[k_in])
    if 'fontFamily' in n: o['font'] = VARS.get(n['fontFamily'], 'sans')
    if n.get('effect', {}).get('type') == 'blur': o['blur'] = rnd(n['effect']['radius'])
    if 'padding' in n: o['pad'] = [rnd(v) for v in pad(n['padding'])]
    if t == 'frame':
        o['auto'] = n.get('layout') != 'none'
        o['children'] = [conv(c) for c in n.get('children', []) if c.get('enabled', True)]
    return o


def cards(frame_id):
    f = by_id(pen['children'], frame_id)
    return {c['name'].removeprefix('Card '): c for c in f['children'] if c.get('ref') == 'Txrfk'}


out = {}
for key, (start_id, scroll_id, frame) in FRAMES.items():
    start, scroll = cards(start_id), cards(scroll_id)
    items = []
    for cid, c in start.items():
        v = c['descendants'][VISUAL]
        to = scroll[cid]
        items.append({
            'id': cid,
            'x': rnd(c['x']), 'y': rnd(c['y']), 'w': rnd(c['width']),
            'rot': round(c.get('rotation', 0), 2),
            'visual': {'h': rnd(v['height']), 'fill': v['fill'], 'r': rnd(v.get('cornerRadius', 3)),
                       'children': [conv(n) for n in v.get('children', []) if n.get('enabled', True)]},
            'to': {'x': rnd(to['x']), 'y': rnd(to['y']), 'w': rnd(to['width'])},
        })
    out[key] = {'frame': frame, 'base': BASE, 'cards': items}

dest = ROOT / 'src/data/hero-cards.json'
dest.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print(f'wrote {dest.relative_to(ROOT)} ({dest.stat().st_size} bytes)')
