"""Snow Friends app icons.

Concept: a paper-cut snowflake (the same flake that is on the Match card backs) with a saffron star at
its heart, on dusk-800. Drawn at 8x and downsampled with LANCZOS so diagonals stay crisp.

Run:  python3 -I icon-design/make_icons.py        (writes public/icons/*.png)
"""
import math
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'icons')
DUSK_800, DUSK_700, DUSK_900 = '#22265c', '#323883', '#171a40'
SNOW, SNOW_EDGE = '#f7f9ff', '#c3cdee'
SAFFRON, SAFFRON_EDGE = '#ffd05a', '#d9a21f'
SS = 8


def arm(d, cx, cy, ang, r0, r1, w, fill):
    x0, y0 = cx + r0 * math.cos(ang), cy + r0 * math.sin(ang)
    x1, y1 = cx + r1 * math.cos(ang), cy + r1 * math.sin(ang)
    d.line([(x0, y0), (x1, y1)], fill=fill, width=int(w))
    for x, y in ((x0, y0), (x1, y1)):
        d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=fill)


def flake(d, cx, cy, R, w, fill, simple=False):
    """Six arms, each with two pairs of branches (one pair when simple, for 32px)."""
    for k in range(6):
        a = math.radians(-90 + 60 * k)
        arm(d, cx, cy, a, 0, R, w, fill)
        for t, ln in ((0.50, 0.30),) if simple else ((0.40, 0.24), (0.68, 0.32)):
            bx, by = cx + R * t * math.cos(a), cy + R * t * math.sin(a)
            for s in (-1, 1):
                arm(d, bx, by, a + s * math.radians(52), 0, R * ln, w * 0.86, fill)


def star(d, cx, cy, Ro, fill):
    pts = []
    for i in range(10):
        r = Ro if i % 2 == 0 else Ro * 0.46
        a = math.radians(-90 + 36 * i)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    d.polygon(pts, fill=fill)


def draw_icon(size, *, glyph=0.40, rounded=True, simple=False, maskable=False):
    S = size * SS
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = S * 0.22
    if maskable or not rounded:
        d.rectangle([0, 0, S, S], fill=DUSK_800)
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=r, fill=DUSK_800)
    cx = cy = S / 2
    # a lighter disc behind the flake gives the paper-cut layers some depth
    d.ellipse([cx - S * (glyph + 0.05), cy - S * (glyph + 0.05), cx + S * (glyph + 0.05), cy + S * (glyph + 0.05)], fill=DUSK_700)
    R = S * glyph
    w = S * (0.085 if simple else 0.062)
    ledge = S * 0.016
    flake(d, cx, cy + ledge, R, w, SNOW_EDGE, simple)       # the ledge under the paper
    flake(d, cx, cy, R, w, SNOW, simple)
    d.ellipse([cx - S * glyph * 0.40, cy - S * glyph * 0.40, cx + S * glyph * 0.40, cy + S * glyph * 0.40], fill=DUSK_800)
    star(d, cx, cy + ledge * 0.7, S * glyph * 0.31, SAFFRON_EDGE)
    star(d, cx, cy, S * glyph * 0.31, SAFFRON)
    return img.resize((size, size), Image.LANCZOS)


def save(name, img, flatten=False):
    if flatten:  # iOS fills transparent corners with black, so apple-touch-icon is full-bleed
        bg = Image.new('RGB', img.size, DUSK_800); bg.paste(img, mask=img.split()[3]); img = bg
    img.save(os.path.join(OUT, name), optimize=True)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    save('icon-512.png', draw_icon(512))
    save('icon-192.png', draw_icon(192))
    save('icon-512-maskable.png', draw_icon(512, glyph=0.31, maskable=True))   # content stays inside the 80% safe circle
    save('apple-touch-icon.png', draw_icon(180, rounded=False, glyph=0.37), flatten=True)
    save('favicon-32.png', draw_icon(32, simple=True, glyph=0.42))
    print('icons written to', os.path.abspath(OUT))
