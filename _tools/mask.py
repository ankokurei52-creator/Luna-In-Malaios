"""Step 1: cut the figure out of the title illustration -> _tools/figure.png (RGBA, original coordinates)."""
from PIL import Image, ImageDraw
from collections import deque
im = Image.open('assets/title.png').convert('RGB'); W, H = im.size; px = im.load()

# generous hull around figure + ribbons (original coords). Everything outside = background.
HULL = [(470, 332), (570, 332), (610, 352), (645, 420), (668, 500), (672, 560), (700, 590), (780, 640), (790, 700), (772, 800), (790, 850), (800, 880),
        (760, 905), (700, 930), (640, 955), (560, 968), (480, 968), (400, 958), (330, 940), (290, 915), (262, 890), (255, 860), (180, 905),
        (170, 870), (300, 740), (352, 690), (345, 640), (372, 590), (385, 560), (385, 520), (400, 480), (430, 420), (450, 360)]
hull = Image.new('L', (W, H), 0); ImageDraw.Draw(hull).polygon(HULL, fill=255); hp = hull.load()

def bglike(r, g, b):
    if g - r >= 22 and b - r >= 24 and g >= 60: return True          # teal fog
    if r >= 105 and g >= 105 and b >= 112 and abs(r - g) < 18 and (b - r) < 26 and (b - r) > -2 and max(r, g, b) < 150: return True  # grey mist
    return False

bg = bytearray(W * H); dq = deque()
for y in range(H):
    for x in range(W):
        if not hp[x, y]: bg[y * W + x] = 1
for y in range(H):
    for x in range(W):
        if hp[x, y]:
            edge = False
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H and bg[ny * W + nx]: edge = True; break
            if edge and bglike(*px[x, y]): bg[y * W + x] = 1; dq.append((x, y))
while dq:
    x, y = dq.popleft()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nx, ny = x + dx, y + dy
        if 0 <= nx < W and 0 <= ny < H and not bg[ny * W + nx] and bglike(*px[nx, ny]): bg[ny * W + nx] = 1; dq.append((nx, ny))

out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); op = out.load()
for y in range(H):
    for x in range(W):
        if not bg[y * W + x]: r, g, b = px[x, y]; op[x, y] = (r, g, b, 255)
out.save('_tools/figure.png')
prev = Image.new('RGBA', (W, H), (255, 0, 255, 255)); prev.alpha_composite(out)
prev.crop((160, 320, 820, 980)).save('_tools/figure_prev.png'); print('ok', out.getbbox())
