"""Pre-render the emoji the app draws (list from scripts/list-emoji.mjs) to small PNGs.

Run:  node scripts/list-emoji.mjs | python3 -I icon-design/make_emoji.py
Source font: Noto Color Emoji (OFL). Output is the same on every device, works offline.
"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "assets", "emoji")
SIZE = 128
os.makedirs(OUT, exist_ok=True)
font = ImageFont.truetype(FONT, 109)

def key(ch):
    return "-".join(f"{ord(c):x}" for c in ch if ord(c) != 0xFE0F)

total = 0
for ch in json.load(sys.stdin):
    im = Image.new("RGBA", (200, 200), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((10, 10), ch, font=font, embedded_color=True)
    bbox = im.getbbox()
    if not bbox:
        raise SystemExit(f"no glyph for {ch!r}")
    im = im.crop(bbox)
    s = (SIZE - 8) / max(im.size)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    tile = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    tile.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2), im)
    p = os.path.join(OUT, key(ch) + ".png")
    tile.quantize(colors=200, method=Image.Quantize.FASTOCTREE).save(p, optimize=True)
    total += os.path.getsize(p)
print(f"wrote emoji PNGs, {total // 1024} KB total")
