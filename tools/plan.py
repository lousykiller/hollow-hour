# node tests/world/props.mjs plan.json; python3 tools/plan.py plan.json out.png LEVEL [x0 z0 x1 z1] -> floor plan drawing
import json, sys
from PIL import Image, ImageDraw
D = json.load(open(sys.argv[1])); L = float(sys.argv[3]); B = list(map(float, sys.argv[4:8])) or [-23.5, -34.5, 29.5, 17]
S = min(1900 / (B[2] - B[0]), 1500 / (B[3] - B[1])); X = lambda x: (x - B[0]) * S; Z = lambda z: (z - B[1]) * S
im = Image.new('RGB', (int(X(B[2])), int(Z(B[3]))), (18, 18, 24)); d = ImageDraw.Draw(im)
for k, r in D['ROOMS'].items():
    if r.get('low', r['y']) == L or (r['y'] <= L < r['y'] + r['h'] and k in ('foyer', 'servstair', 'cellarstair') and L != -5): b = r['b']; d.rectangle([X(b[0]), Z(b[1]), X(b[2]), Z(b[3])], fill=(44, 44, 58), outline=(230, 230, 230)); d.text((X(b[0]) + 8, Z(b[1]) + 8), k, fill=(120, 160, 255))
for r in D['RAMPS']: b = r['b']; d.rectangle([X(b[0]), Z(b[1]), X(b[2]), Z(b[3])], outline=(90, 90, 160))
for h in D['hedges'] if L == 0 else []: d.line([X(h[0]), Z(h[1]), X(h[2]), Z(h[3])], fill=(60, 120, 60), width=int(0.7 * S))
for c in D['COLLIDERS']:
    b = c['b']
    if b[1] < L + 1.6 and b[4] > L + .2: d.rectangle([X(b[0]), Z(b[2]), X(b[3]), Z(b[5])], fill=(110, 84, 50) if c['low'] else (150, 100, 60) if c['see'] else (120, 50, 50), outline=(220, 180, 120))
for p in D['props']:
    if abs(p['y'] - L) < 4 and p['type'][0] != '_': d.text((X(p['x']) - 14, Z(p['z']) - 5), p['type'], fill=(255, 235, 190))
for o in D['DOORS']:
    if o['y'] == L: h = o['w'] / 2; d.line([X(o['x'] - h), Z(o['z']), X(o['x'] + h), Z(o['z'])] if o['axis'] == 'x' else [X(o['x']), Z(o['z'] - h), X(o['x']), Z(o['z'] + h)], fill=(0, 255, 160), width=5)
for a in D['anchors'] + D['night']:
    if a['y'] == L: x, z = X(a['x']), Z(a['z']); col = (255, 90, 90) if a.get('type') in ('wp', 'foe', 'zone') else (90, 220, 255); d.ellipse([x - 3, z - 3, x + 3, z + 3], fill=col); d.text((x + 4, z + 2), a['id'], fill=col)
im.save(sys.argv[2])
