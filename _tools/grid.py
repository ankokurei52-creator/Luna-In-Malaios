import sys
from PIL import Image, ImageDraw
# usage: grid.py src out x0 y0 x1 y1 scale step [mirror]
src, out, x0, y0, x1, y1, sc, step = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:9])
im = Image.open(src).convert('RGBA')
if len(sys.argv) > 9 and sys.argv[9] == 'm': im = im.transpose(Image.FLIP_LEFT_RIGHT)
bg = Image.new('RGBA', im.size, (70, 80, 100, 255)); bg.alpha_composite(im)
c = bg.crop((x0, y0, x1, y1)).resize(((x1 - x0) * sc, (y1 - y0) * sc), Image.NEAREST); d = ImageDraw.Draw(c)
for x in range((x0 // step + 1) * step, x1, step):
    d.line([((x - x0) * sc, 0), ((x - x0) * sc, c.height)], fill=(255, 255, 0, 255)); d.text(((x - x0) * sc + 2, 2), str(x), fill=(255, 255, 0, 255))
for y in range((y0 // step + 1) * step, y1, step):
    d.line([(0, (y - y0) * sc), (c.width, (y - y0) * sc)], fill=(0, 255, 255, 255)); d.text((2, (y - y0) * sc + 2), str(y), fill=(0, 255, 255, 255))
c.save(out)
