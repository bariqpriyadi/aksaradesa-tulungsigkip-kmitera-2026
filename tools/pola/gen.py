# Pola tapis piksel untuk latar situs: kotak membulat seperti lambang ITERA, disusun menjadi
# belah ketupat ala tenun tapis Lampung, dengan siger di atas medali. Menulis tiga SVG ke
# frontend/static/img/pola/:
#   tapis.svg   ubin berulang (dipakai sebagai mask, warnanya dari CSS)
#   medali.svg  medali besar untuk kepala halaman (mask)
#   pita.svg    pita pembatas berwarna (Hijau Daun dan Kertas)
# Jalankan dari akar repo: python3 tools/pola/gen.py
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'frontend', 'static', 'img', 'pola')
def rects(cells, p, s, r, fill=None, ox=0, oy=0):
    f = f' fill="{fill}"' if fill else ''
    off = (p - s) / 2
    return ''.join(f'<rect x="{ox + x*p + off:g}" y="{oy + y*p + off:g}" width="{s:g}" height="{s:g}" rx="{r:g}"{f}/>' for x, y in sorted(cells))
def ring(cx, cy, d, every=1, phase=0):
    out = []
    for dx in range(-d, d + 1):
        for sy in (-1, 1):
            dy = sy * (d - abs(dx))
            if dy == 0 and sy == 1: continue
            out.append((cx + dx, cy + dy))
    out = sorted(set(out))
    return [c for c in out if ((c[0] + c[1] + phase) // 1) % every == 0] if every > 1 else out
def disc(cx, cy, d):
    return [(cx + dx, cy + dy) for dx in range(-d, d + 1) for dy in range(-d, d + 1) if abs(dx) + abs(dy) <= d]
def star(cx, cy):
    return disc(cx, cy, 1) + [(cx + 2, cy), (cx - 2, cy), (cx, cy + 2), (cx, cy - 2)]

# 1) tile: big ketupat in the middle, small ketupat at the corners, dashed links between them
N = 20
cells = set()
c = N // 2
cells |= set(ring(c, c, 7))
cells |= set(c2 for c2 in ring(c, c, 5) if (c2[0] + c2[1]) % 2 == 0)
cells |= set(star(c, c))
for (x, y) in [(0, 0), (N, 0), (0, N), (N, N)]:
    cells |= set(ring(x, y, 2)); cells.add((x, y))
for k in (1, 19):
    cells |= {(k, c), (c, k)}
cells = {(x % N, y % N) for x, y in cells}
P, S, R = 8, 6, 1.5
tile = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N*P} {N*P}" width="{N*P}" height="{N*P}" shape-rendering="crispEdges">{rects(cells, P, S, R)}</svg>'
open(os.path.join(OUT, 'tapis.svg'), 'w').write(tile)

# 2) medallion: concentric ketupat (the dashed one from the draft), a star in the middle and a
#    pixel siger (Lampung crown) standing on the top tip, as in the draft
M = 33; m = M // 2; TOP = 14
cells = set()
cy = m + TOP
cells |= set(ring(m, cy, 16))
cells |= set(c2 for c2 in ring(m, cy, 14) if (c2[0] + c2[1]) % 2 == 0)
cells |= set(ring(m, cy, 11))
cells |= set(c2 for c2 in ring(m, cy, 8) if (c2[0] + c2[1]) % 2 == 0)
cells |= set(ring(m, cy, 5))
cells |= set(star(m, cy))
for (x, y) in [(m, cy - 11), (m, cy + 11), (m - 11, cy), (m + 11, cy)]:
    cells |= set(ring(x, y, 1)); cells.add((x, y))
# siger: a curved base two cells thick, nine peaks, the middle one tallest
base = cy - 16 - 1
sig = set()
for dx in range(-12, 13):
    lift = round(3 * (dx / 12) ** 2)
    for t in range(2):
        sig.add((m + dx, base - lift - t))
heights = {0: 9, 3: 8, 6: 7, 9: 5, 12: 4}
for k, hgt in heights.items():
    for sgn in ((1,) if k == 0 else (1, -1)):
        x0 = m + sgn * k
        lift = round(3 * (k / 12) ** 2)
        top = base - lift - 1
        for t in range(1, hgt + 1):
            lean = sgn * (1 if k >= 6 and t > hgt * 0.6 else 0)
            if t <= hgt * 0.45:
                sig |= {(x0 - 1 + lean, top - t), (x0 + lean, top - t), (x0 + 1 + lean, top - t)}
            else:
                sig.add((x0 + lean, top - t))
cells |= sig
minx = min(x for x, y in cells); miny = min(y for x, y in cells)
maxx = max(x for x, y in cells); maxy = max(y for x, y in cells)
cells = {(x - minx, y - miny) for x, y in cells}
MW, MH = maxx - minx + 1, maxy - miny + 1
P2, S2, R2 = 12, 8, 2
med = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {MW*P2} {MH*P2}" width="{MW*P2}" height="{MH*P2}">{rects(cells, P2, S2, R2)}</svg>'
open(os.path.join(OUT, 'medali.svg'), 'w').write(med)

# 3) band: a row of ketupat on Hijau Daun, pixels in Kertas, lines along both edges
H = 11; W = 12; h = H // 2
cells = set()
for x in range(W):
    cells |= {(x, 0), (x, H - 1)}
cells |= set(ring(W // 2, h, 3))
cells.add((W // 2, h))
cells |= set(ring(0, h, 1)) | set(ring(W, h, 1))
cells = {(x % W, y) for x, y in cells}
P3, S3, R3 = 4, 3, 0.75
band = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*P3} {H*P3}" width="{W*P3}" height="{H*P3}" shape-rendering="crispEdges">'
        f'<rect width="{W*P3}" height="{H*P3}" fill="#1E5B3A"/>{rects(cells, P3, S3, R3, "#F5F4EF")}</svg>')
open(os.path.join(OUT, 'pita.svg'), 'w').write(band)
for f in ['tapis.svg', 'medali.svg', 'pita.svg']:
    print(f, os.path.getsize(os.path.join(OUT, f)), 'bytes')
