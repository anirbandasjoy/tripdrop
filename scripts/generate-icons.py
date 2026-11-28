"""Generates the PWA icon set from the TripDrop brand mark. Run: python3 scripts/generate-icons.py"""
from PIL import Image, ImageDraw

INDIGO = (79, 70, 229)
WHITE = (250, 250, 252)


def draw_icon(size: int, maskable: bool) -> Image.Image:
    scale = 4
    s = size * scale
    image = Image.new("RGBA", (s, s), INDIGO + (255,) if maskable else (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    if not maskable:
        draw.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * 0.28), fill=INDIGO)
    inset = 0.2 if maskable else 0.0
    unit = s * (1 - 2 * inset) / 32
    ox = oy = s * inset
    p = lambda x, y: (ox + x * unit, oy + y * unit)  # noqa: E731
    cx, cy, r = 16, 13.4, 7
    draw.ellipse((*p(cx - r, cy - r), *p(cx + r, cy + r)), fill=WHITE)
    draw.polygon([p(cx - 6.1, cy + 3.4), p(cx + 6.1, cy + 3.4), p(cx, cy + 11.3)], fill=WHITE)
    line = [p(11.8, 15.6), p(14.4, 12.9), p(16.3, 14.8), p(17.7, 13.5), p(20.2, 15.6)]
    draw.line(line, fill=INDIGO, width=max(2, int(unit * 1.6)), joint="curve")
    return image.resize((size, size), Image.LANCZOS)


for size in (192, 512):
    draw_icon(size, False).save(f"public/icons/icon-{size}.png")
    draw_icon(size, True).save(f"public/icons/maskable-{size}.png")
apple = draw_icon(180, True).convert("RGB")
apple.save("public/icons/apple-touch-icon.png")
draw_icon(48, False).save("src/app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("Icons written to public/icons")
