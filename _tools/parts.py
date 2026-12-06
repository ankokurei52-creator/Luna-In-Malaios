"""Step 2: split the cut-out illustration into rig parts. Output: parts.js (embedded PNGs + pivots), preview.png"""
from PIL import Image, ImageDraw
import base64, io, json
fig = Image.open('_tools/figure.png').convert('RGBA'); W, H = fig.size; fp = fig.load()
MX = lambda x: W - 1 - x                                   # mirror so the sword arm faces right
Q = 0.32                                                    # atlas scale (orig px -> atlas px)

def poly_mask(pts):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return m.load()
def lum(r, g, b): return (r * 299 + g * 587 + b * 114) // 1000
def hairlike(r, g, b, y=0): return lum(r, g, b) > 105 and max(r, g, b) - min(r, g, b) < 70 and (r - b) < 30
def redlike(r, g, b, y=0): return r > 52 and r - g > 22 and r - b > 10
def swordlike(r, g, b, y=0): return (r > 110 and (r - g > 28 or lum(r, g, b) > 190)) and not (r < 90)

def nothair(r, g, b, y=0): return not (hairlike(r, g, b) and y < 604)
HEAD = [(452, 342), (545, 338), (595, 372), (618, 430), (628, 470), (590, 476), (560, 468), (520, 480), (480, 474), (445, 480), (418, 470), (425, 420), (436, 372)]
HAIR_L = [(470, 468), (425, 470), (398, 498), (388, 540), (392, 590), (432, 592), (452, 560), (462, 520)]
HAIR_R = [(552, 468), (600, 468), (640, 495), (652, 540), (642, 590), (602, 592), (584, 545), (560, 500)]
SLEEVE_U = [(405, 500), (472, 498), (476, 560), (462, 640), (452, 668), (384, 662), (378, 640), (392, 590), (402, 545)]
SWORD = [(398, 668), (475, 668), (486, 705), (462, 775), (350, 855), (205, 930), (165, 905), (163, 850), (240, 785), (250, 700), (340, 680)]
ARM_O = [(526, 498), (594, 498), (606, 540), (602, 600), (620, 655), (602, 678), (520, 676), (500, 697), (460, 695), (456, 648), (498, 630), (556, 612), (562, 560)]
RIB_S = [(190, 580), (448, 568), (450, 625), (395, 650), (300, 700), (190, 740)]
RIB_O = [(588, 572), (690, 575), (800, 640), (805, 800), (745, 800), (700, 690), (620, 650), (592, 625)]
ORDER = [  # name, polygon, colour test (None = any), is_overlay (leaves a hole in the base)
    ('sword', SWORD, swordlike, True), ('sleeveU', SLEEVE_U, nothair, True), ('armO', ARM_O, nothair, True), ('ribS', RIB_S, redlike, True), ('ribO', RIB_O, redlike, True),
    ('hairL', HAIR_L, hairlike, True), ('hairR', HAIR_R, hairlike, True), ('head', HEAD, None, True)]
SPLIT_Y = 628
masks = [(n, poly_mask(p), t, o) for n, p, t, o in ORDER]
assign = {}
imgs = {n: Image.new('RGBA', (W, H), (0, 0, 0, 0)) for n in ['sword', 'sleeveU', 'armO', 'ribS', 'ribO', 'hairL', 'hairR', 'head', 'torso', 'skirt']}
P = {n: im.load() for n, im in imgs.items()}
holes = set()
for y in range(H):
    for x in range(W):
        r, g, b, a = fp[x, y]
        if not a: continue
        name = None
        for n, m, t, o in masks:
            if m[x, y] and (t is None or t(r, g, b, y)): name = n; break
        if name is None: name = 'torso' if y <= SPLIT_Y else 'skirt'
        P[name][x, y] = (r, g, b, 255)
        if name not in ('torso', 'skirt'): holes.add((x, y))
# one-handed rig: the off arm stays baked into the torso (resting across the waist, as in the illustration)
for y in range(H):
    for x in range(W):
        if P['armO'][x, y][3]: P['torso'][x, y] = P['armO'][x, y]; P['armO'][x, y] = (0, 0, 0, 0); holes.discard((x, y))
# --- cleanup: drop background-looking pixels in dress layers, then tiny stray islands in every part ---
for base in ('torso', 'skirt'):
    bp = P[base]
    for y in range(H):
        for x in range(W):
            r, g, b, a = bp[x, y]
            if a and g - r >= 10 and b - r >= 20 and lum(r, g, b) > 72: bp[x, y] = (0, 0, 0, 0)
def islands(name, minsz):
    im = imgs[name]; pp = P[name]; bb = im.getbbox()
    if not bb: return
    seen = set(); x0, y0, x1, y1 = bb
    for y in range(y0, y1):
        for x in range(x0, x1):
            if pp[x, y][3] and (x, y) not in seen:
                comp = [(x, y)]; seen.add((x, y)); i = 0
                while i < len(comp):
                    cx, cy = comp[i]; i += 1
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            nx, ny = cx + dx, cy + dy
                            if 0 <= nx < W and 0 <= ny < H and (nx, ny) not in seen and pp[nx, ny][3]: seen.add((nx, ny)); comp.append((nx, ny))
                if len(comp) < minsz:
                    for (cx, cy) in comp: pp[cx, cy] = (0, 0, 0, 0); holes.discard((cx, cy))
for n, k in (('sword', 14), ('ribS', 20), ('ribO', 40), ('hairL', 60), ('hairR', 60), ('head', 150), ('torso', 600), ('skirt', 2500), ('sleeveU', 150)): islands(n, k)
# fill the holes the removed parts leave in the dress (only where dress surrounds them left AND right) from neighbouring dress pixels,
# so swinging the sword arm / hair never shows a gap. Fills go in the layer that owns that row (torso above SPLIT_Y, skirt below).
DRESS = (34, 31, 42)
def union(x, y): return P['torso'][x, y][3] or P['skirt'][x, y][3]
def pix(x, y): return P['torso'][x, y] if P['torso'][x, y][3] else P['skirt'][x, y]
def isdress(c): return c[3] and lum(*c[:3]) < 120 and c[0] - c[1] < 45
import random
rnd = random.Random(7); todo = []
for (x, y) in holes:
    if y < 482 or union(x, y): continue
    if any(union(x - d, y) for d in range(1, 46) if x - d >= 0) and any(union(x + d, y) for d in range(1, 46) if x + d < W): todo.append((x, y))
fills = {}
for (x, y) in todo:
    cands = []
    for d in range(2, 70):
        for yy in (y + d, y - d):
            if 0 <= yy < H and union(x, yy) and isdress(pix(x, yy)): cands.append(pix(x, yy)); break
        if len(cands) >= 3: break
    for d in range(3, 40):
        for xx in (x - d, x + d):
            if 0 <= xx < W and union(xx, y) and isdress(pix(xx, y)): cands.append(pix(xx, y)); break
        if len(cands) >= 5: break
    if cands:
        n = len(cands); j = rnd.randint(-3, 3)
        fills[(x, y)] = (max(0, sum(c[0] for c in cands) // n + j), max(0, sum(c[1] for c in cands) // n + j), max(0, sum(c[2] for c in cands) // n + j), 255)
    else: fills[(x, y)] = DRESS + (255,)
for (x, y), v in fills.items(): P['torso' if y <= SPLIT_Y else 'skirt'][x, y] = v
for y in range(SPLIT_Y - 34, SPLIT_Y + 1):
    for x in range(W):
        if P['torso'][x, y][3] and not P['skirt'][x, y][3]: P['skirt'][x, y] = P['torso'][x, y]
import math
GR = (442, 684); best = None
for y in range(H):
    for x in range(W):
        r, g, b, a = P['sword'][x, y]
        if a and lum(r, g, b) > 195:
            d = math.hypot(x - GR[0], y - GR[1])
            if best is None or d > best[0]: best = (d, x, y)
sw_dx, sw_dy = -(best[1] - GR[0]), best[2] - GR[1]          # mirrored: forward = -orig dx
SW = {'ang': math.degrees(math.atan2(sw_dx, sw_dy)), 'len': best[0] * Q}
print('sword', SW, best)
# --- export mirrored + downscaled ---
PIV = {'hip': (500, 640), 'neck': (500, 472), 'shU': (440, 516), 'gripU': (442, 684), 'shO': (560, 516), 'hairL': (448, 470), 'hairR': (556, 470),
       'ribS': (450, 592), 'ribO': (590, 592), 'feet': (500, 968), 'handO': (480, 668)}
out, meta = {}, {'Q': Q, 'parts': {}, 'piv': {}, 'sword': SW}
for n, im in imgs.items():
    m = im.transpose(Image.FLIP_LEFT_RIGHT); bb = m.getbbox()
    if not bb: print('EMPTY', n); continue
    bb = (max(0, bb[0] - 1), max(0, bb[1] - 1), min(W, bb[2] + 1), min(H, bb[3] + 1)); c = m.crop(bb)
    c = c.resize((max(1, round(c.width * Q)), max(1, round(c.height * Q))), Image.BOX)
    buf = io.BytesIO(); c.save(buf, 'PNG'); meta['parts'][n] = {'src': 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode(), 'x': bb[0] * Q, 'y': bb[1] * Q, 'w': c.width, 'h': c.height}
    out[n] = (c, bb)
for k, (x, y) in PIV.items(): meta['piv'][k] = [MX(x) * Q, y * Q]
open('parts.js', 'w').write('const LUNA_PARTS = ' + json.dumps(meta) + ';\n')
# preview: reassemble in draw order
order = ['ribS', 'ribO', 'skirt', 'torso', 'sleeveU', 'sword', 'hairL', 'hairR', 'head']
cv = Image.new('RGBA', (int(W * Q) + 4, int(H * Q) + 4), (60, 70, 90, 255))
for n in order: c, bb = out[n]; cv.alpha_composite(c, (int(bb[0] * Q), int(bb[1] * Q)))
cv.crop((60, 150, 440, 500)).resize((760, 700), Image.NEAREST).save('_tools/parts_prev.png')
print({n: (v[1][2] - v[1][0], v[1][3] - v[1][1]) for n, v in out.items()}); print(meta['piv'])
