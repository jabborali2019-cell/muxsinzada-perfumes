"""Готовит фото флаконов: чисто белый фон, квадрат 1000x1000, центр, чёткая цветокоррекция.
python -I process_photos.py <src_dir> <out_dir> id:slug ...
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

SIZE = 1000
PAD = 0.09  # поля вокруг флакона


def whiten_background(im: Image.Image, thresh: int = 18) -> Image.Image:
    """Заливает белым только фон, связанный с краями картинки (флакон не трогается)."""
    im = im.copy()
    w, h = im.size
    seeds = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]
    for s in seeds:
        r, g, b = im.getpixel(s)
        if min(r, g, b) > 225:
            ImageDraw.floodfill(im, s, (255, 255, 255), thresh=thresh)
    return im


def trim(im: Image.Image) -> Image.Image:
    bg = Image.new('RGB', im.size, (255, 255, 255))
    diff = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 10 else 0)
    box = diff.getbbox()
    return im.crop(box) if box else im


def process(src: Path, dst: Path) -> None:
    im = Image.open(src)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        white = Image.new('RGBA', im.size, (255, 255, 255, 255))
        im = Image.alpha_composite(white, im)
    im = im.convert('RGB')
    im = whiten_background(im)
    im = trim(im)

    inner = int(SIZE * (1 - 2 * PAD))
    scale = min(inner / im.width, inner / im.height)
    new = (max(1, round(im.width * scale)), max(1, round(im.height * scale)))
    im = im.resize(new, Image.LANCZOS)

    # Цветокоррекция: немного контраста и насыщенности, затем резкость
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(1.08)
    radius = 1.6 if scale > 1.4 else 1.1
    im = im.filter(ImageFilter.UnsharpMask(radius=radius, percent=85, threshold=2))

    canvas = Image.new('RGB', (SIZE, SIZE), (255, 255, 255))
    canvas.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    canvas = whiten_background(canvas, thresh=14)
    dst.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dst, 'JPEG', quality=90, optimize=True, progressive=True, subsampling=0)
    print(f'{src.name} -> {dst.name}  source scale x{scale:.2f}')


if __name__ == '__main__':
    src_dir, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    for pair in sys.argv[3:]:
        pid, slug = pair.split(':', 1)
        process(src_dir / f'p{pid}.jpg', out_dir / f'{slug}.jpg')
