from pathlib import Path

from PIL import Image
from rembg import remove

root = Path(__file__).resolve().parents[1]
src = root / 'assets' / 'Confident Wavy-Haired Portrait.png'
out = root / 'public' / 'images' / 'portrait.png'
out.parent.mkdir(parents=True, exist_ok=True)

img = Image.open(src).convert('RGBA')
cut = remove(img)

pixels = cut.load()
w, h = cut.size

# Harden mask: clear soft bg, keep hair fringe, solid subject
for y in range(h):
    for x in range(w):
        r, g, b, a = pixels[x, y]
        if a < 48:
            pixels[x, y] = (r, g, b, 0)
        elif a >= 200:
            pixels[x, y] = (r, g, b, 255)

cut.save(out, 'PNG')
hist = cut.getchannel('A').histogram()
print(f'saved {out} {cut.size}')
print(f'transparent={hist[0]} partial={sum(hist[1:254])} opaque={hist[255]}')
