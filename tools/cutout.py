"""Вырезает флакон с белого фона в PNG с прозрачностью (для тёмных блоков сайта).
Края пересчитываются как «цвет в альфу», поэтому на чёрном фоне нет белой каймы.
python -I tools/cutout.py <input.jpg> <output.png> [max_height]
"""
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

MARK = (255, 0, 255)


def cutout(src: str, dst: str, max_h: int = 900) -> None:
    im = Image.open(src).convert('RGB')
    w, h = im.size
    marked = im.copy()
    for s in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if marked.getpixel(s) == (255, 255, 255):
            ImageDraw.floodfill(marked, s, MARK, thresh=6)
    # Маска фона: пиксели, залитые маркером
    diff = ImageChops.difference(marked, Image.new('RGB', im.size, MARK)).convert('L')
    bg = diff.point(lambda v: 255 if v == 0 else 0)
    near_bg = bg.filter(ImageFilter.MaxFilter(5))

    alpha = ImageChops.invert(bg)
    px, ap, bp, np_ = im.load(), alpha.load(), bg.load(), near_bg.load()
    out = im.copy()
    op = out.load()
    for y in range(h):
        for x in range(w):
            if bp[x, y] or not np_[x, y]:
                continue
            r, g, b = px[x, y]
            a = max(255 - r, 255 - g, 255 - b) / 255
            if a <= 0.02:
                ap[x, y] = 0
                continue
            a = min(1.0, a * 1.15)
            ap[x, y] = round(a * 255)
            op[x, y] = tuple(max(0, min(255, round(255 - (255 - c) / a))) for c in (r, g, b))
    out.putalpha(alpha)
    out = out.crop(alpha.getbbox())
    if out.height > max_h:
        out = out.resize((round(out.width * max_h / out.height), max_h), Image.LANCZOS)
    out.save(dst, 'PNG', optimize=True)
    print(f'{src} -> {dst} {out.size}')


if __name__ == '__main__':
    cutout(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 900)
