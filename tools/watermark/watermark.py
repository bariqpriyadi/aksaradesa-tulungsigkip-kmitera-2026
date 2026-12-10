#!/usr/bin/env python3
"""Watermark foto dokumentasi.

Lencana putih berisi logo di kiri atas, ikon media sosial dan nama akun di
kiri bawah. Foto diputar sesuai EXIF, dikecilkan, lalu disimpan sebagai WebP
tanpa metadata (lokasi GPS dari kamera ikut terhapus).

    python3 tools/watermark/watermark.py FOLDER_ATAU_FOTO... -o FOLDER_KELUAR
    python3 tools/watermark/watermark.py --overlay 1920x1080 -o overlay.png

Isi lencana dan nama akun diatur di tools/watermark/watermark.json. Jalankan
dari akar repo; butuh Python 3 dan Pillow dengan dukungan WebP.
"""

import argparse
import json
import math
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[2]
CONFIG = Path(__file__).with_name("watermark.json")
PHOTO_EXT = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".bmp"}

# Ukuran relatif terhadap sisi terpendek foto, supaya sama di foto mendatar dan tegak.
MARGIN = 0.04
BADGE_H = 0.06
TEXT = 0.022


# ---------- Ikon (geometri sama dengan frontend/icons/*.svg, kotak 24x24) ----------

def _stroke(draw, pts, w, fill):
    draw.line(pts, fill=fill, width=round(w), joint="curve")
    r = w / 2
    for x, y in (pts[0], pts[-1]):
        draw.ellipse((x - r, y - r, x + r, y + r), fill=fill)


def _instagram(draw, k, w, fill):
    draw.rounded_rectangle((3.5 * k, 3.5 * k, 20.5 * k, 20.5 * k), radius=4.5 * k, outline=fill, width=round(w))
    draw.ellipse((8 * k, 8 * k, 16 * k, 16 * k), outline=fill, width=round(w))
    r = (0.6 + 0.75) * k
    draw.ellipse((17.2 * k - r, 6.8 * k - r, 17.2 * k + r, 6.8 * k + r), fill=fill)


def _tiktok(draw, k, w, fill):
    # M14 3 v11.5 a3.5 3.5 0 1 1 -3.5 -3.5: garis turun, lalu busur 270 derajat berpusat di (10.5, 14.5).
    pts = [(14, 3), (14, 14.5)]
    pts += [(10.5 + 3.5 * math.cos(math.radians(a)), 14.5 + 3.5 * math.sin(math.radians(a))) for a in range(0, 271, 6)]
    _stroke(draw, [(x * k, y * k) for x, y in pts], w, fill)
    # M14 3 c.4 2.8 2.2 4.6 5 5
    p0, p1, p2, p3 = (14, 3), (14.4, 5.8), (16.2, 7.6), (19, 8)
    curve = []
    for i in range(25):
        t = i / 24
        curve.append(tuple(
            (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
            for a, b, c, d in zip(p0, p1, p2, p3)
        ))
    _stroke(draw, [(x * k, y * k) for x, y in curve], w, fill)


ICONS = {"instagram": _instagram, "tiktok": _tiktok}


def icon(name, size, color):
    if name not in ICONS:
        sys.exit(f"ikon {name!r} belum ada; pilihan: {', '.join(ICONS)}")
    ss = 4  # digambar 4x lebih besar lalu dikecilkan agar tepinya halus
    big = Image.new("RGBA", (size * ss, size * ss), (0, 0, 0, 0))
    k = size * ss / 24
    ICONS[name](ImageDraw.Draw(big), k, 1.9 * k, color)
    return big.resize((size, size), Image.LANCZOS)


# ---------- Lapisan watermark ----------

def overlay(width, height, cfg):
    base = min(width, height)
    m = round(MARGIN * base)
    layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))

    # Lencana putih: logo berjajar di dalam kapsul.
    h = round(BADGE_H * base)
    lh = round(h * 0.68)
    pad, gap = round(h * 0.34), round(h * 0.22)
    logos = []
    for p in cfg["logos"]:
        im = Image.open(ROOT / p).convert("RGBA")
        logos.append(im.resize((max(1, round(im.width * lh / im.height)), lh), Image.LANCZOS))
    bw = 2 * pad + sum(im.width for im in logos) + gap * (len(logos) - 1)
    shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((m, m + round(h * .05), m + bw, m + h + round(h * .05)), radius=h / 2, fill=(14, 20, 17, 60))
    layer.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(h * .12)))
    ImageDraw.Draw(layer).rounded_rectangle((m, m, m + bw, m + h), radius=h / 2, fill=(255, 255, 255, 255))
    x = m + pad
    for im in logos:
        layer.alpha_composite(im, (x, m + (h - lh) // 2))
        x += im.width + gap

    # Nama akun di kiri bawah, putih dengan bayangan tipis agar terbaca di latar terang.
    fs = round(TEXT * base)
    font = ImageFont.truetype(str(ROOT / cfg["font"]), fs)
    isz = round(fs * 1.15)
    row = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(row)
    asc, desc = font.getmetrics()
    y_mid = height - m - isz / 2
    x = m
    for group in cfg["handles"]:
        for name in group["icons"]:
            row.alpha_composite(icon(name, isz, (255, 255, 255, 255)), (round(x), round(y_mid - isz / 2)))
            x += isz + fs * 0.3
        x += fs * 0.15
        draw.text((x, y_mid), group["text"], font=font, fill=(255, 255, 255, 255), anchor="lm")
        x += draw.textlength(group["text"], font=font) + fs * 1.4
    alpha = row.getchannel("A")
    dark = Image.new("RGBA", (width, height), (14, 20, 17, 0))
    dark.putalpha(alpha.point(lambda a: a * 170 // 255))
    dark = dark.filter(ImageFilter.GaussianBlur(fs * 0.18))
    layer.alpha_composite(dark, (0, max(1, round(fs * 0.06))))
    layer.alpha_composite(row)
    return layer


def out_name(path):
    stem = re.sub(r"[^a-z0-9]+", "-", path.stem.lower()).strip("-") or "foto"
    return stem + ".webp"


def process(src, dst, cfg):
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    scale = cfg["maxSide"] / max(im.size)
    if scale < 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    im = im.convert("RGBA")
    im.alpha_composite(overlay(im.width, im.height, cfg))
    im.convert("RGB").save(dst, "WEBP", quality=cfg["quality"], method=6)
    return im.size


def main():
    ap = argparse.ArgumentParser(description="Beri watermark foto dokumentasi.")
    ap.add_argument("inputs", nargs="*", help="foto atau folder berisi foto")
    ap.add_argument("-o", "--out", required=True, help="folder keluaran (atau file PNG untuk --overlay)")
    ap.add_argument("--overlay", metavar="LEBARxTINGGI", help="hanya buat lapisan watermark PNG transparan, untuk video")
    args = ap.parse_args()
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))

    if args.overlay:
        w, h = (int(v) for v in args.overlay.lower().split("x"))
        overlay(w, h, cfg).save(args.out)
        print(f"{args.out} ({w}x{h})")
        return

    files = []
    for p in map(Path, args.inputs):
        files += sorted(f for f in p.rglob("*") if f.suffix.lower() in PHOTO_EXT) if p.is_dir() else [p]
    if not files:
        sys.exit("tidak ada foto; beri folder atau file .jpg/.png/.webp")
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    seen = set()
    for f in files:
        name = out_name(f)
        if name in seen:
            sys.exit(f"dua foto menghasilkan nama yang sama: {name}; ganti salah satu nama file")
        seen.add(name)
        w, h = process(f, out / name, cfg)
        print(f"{f} -> {out / name} ({w}x{h})")


if __name__ == "__main__":
    main()
