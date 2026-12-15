# Pola latar situs dari kotak membulat seperti lambang ITERA, disusun ala tenun tapis Lampung.
# Menulis tiga SVG ke frontend/static/img/pola/:
#   batik.svg   ubin batik berulang: lambang ITERA dan logo Bina Desa di dalam bingkai ketupat,
#               siger di atasnya, jalur sirkuit di antaranya (mask, warnanya dari CSS)
#   medali.svg  medali besar untuk kepala halaman (mask)
#   pita.svg    pita pembatas berwarna (Hijau Daun dan Kertas)
#   sudut-*.svg hiasan sudut tapis (siku) untuk keempat pojok blok berpola (mask)
# Jalankan dari akar repo: python3 tools/pola/gen.py
import math, os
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

# 1) medallion: concentric ketupat (the dashed one from the draft), a star in the middle and a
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

# 2) band: a row of ketupat on Hijau Daun, pixels in Kertas, lines along both edges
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
# 3) batik: a lattice of ketupat frames edged with tapis hooks, the ITERA emblem in one and the
#    Bina Desa logo in the next, each crowned with a siger on its top tip, with squares of siku
#    hooks where four frames meet and circuit traces and vias running in the channels between
#    them. The emblem's own grid carries on around it in smaller and smaller squares, so the
#    island grows out of the weave. Most of the tile is drawn once in <defs> and placed with <use>.
T = 320                      # tile size
R = 138                      # half diagonal of each ketupat frame
H = R / math.sqrt(2)         # half side of the frame in rotated coordinates
# ITERA emblem: cells (i along the island, j across) of rounded squares on a 45 degree grid
ITERA = [(0,2),(1,2),(2,2),(2,3),(3,2),(3,3),(4,2),(4,3),(5,2),(5,3),(5,4),(6,2),(6,3),(6,4),(7,1),(7,2),(7,3),(7,4),(8,1),(8,2),(8,3),(8,4),(8,5),(9,1),(9,2),(9,3),(9,4),(9,5),(10,1),(10,2),(10,3),(10,4),(10,5),(11,0),(11,1),(11,2),(11,3),(11,4),(11,5),(12,0),(12,1),(12,2),(12,3),(12,4),(12,5),(13,0),(13,1),(13,2),(13,3),(13,4),(13,5),(14,0),(14,1),(14,2),(14,3),(14,4),(14,5),(15,1),(15,2),(15,3),(15,4),(15,5),(16,1),(16,2),(16,3),(16,4),(17,1),(17,2),(17,3),(17,4),(18,2),(18,3),(19,2)]
def f(v):
    t = f'{v:.1f}'.rstrip('0').rstrip('.')
    return '0' if t == '-0' else t
def rr(x, y, s, r):          # rounded square centred on x,y
    return f'<rect x="{f(x-s/2)}" y="{f(y-s/2)}" width="{f(s)}" height="{f(s)}" rx="{f(r)}"/>'
SIGER = (64, 44)             # siger width, and how far its base sits below the frame's top tip
def in_siger(px, py, m=5):
    # is a point (page coordinates from the frame centre) under the siger that crowns the tip?
    w, d = SIGER; base = -R + d
    return abs(px) < w/2 + m and base - w*0.47 - m < py < base + m + 1
def ketupat_frame():
    # one ketupat frame in rotated coordinates (a square of half side H): a dashed line as in
    # the draft, and inside it a band of tapis hooks (kait siku-siku) on a base line, with a
    # square in each corner of the band. Where the siger crowns the top tip the frame is
    # cleared by the mask "m", which follows the siger's outline.
    def side(k, s_, t):        # point on side k (0 top, then clockwise) at s_ along, t inward
        return [(s_, -H + t), (H - t, s_), (-s_, H - t), (-H + t, -s_)][k]
    dash, hook = [], []
    a0, b0, b1 = 3, 8, 18      # dashed line, outer and inner edge of the hook band
    L = H - b1; n = 12; U = 2*L/n; Wd = b1 - b0
    for k in range(4):
        for i in range(14):    # dashes
            s0 = -H + a0 + (i + 0.2)*(2*(H - a0)/14); s1 = s0 + 0.6*(2*(H - a0)/14)
            p0, p1 = side(k, s0, a0), side(k, s1, a0)
            dash.append(f'M{f(p0[0])} {f(p0[1])}L{f(p1[0])} {f(p1[1])}')
        for i in range(n):     # hooks: a spiral rising from the base line toward the dashes
            s0 = -L + i*U
            pts = [(s0, b1), (s0 + U, b1)]
            spiral = [(s0 + 0.18*U, b1), (s0 + 0.18*U, b0), (s0 + 0.86*U, b0), (s0 + 0.86*U, b0 + 0.64*Wd),
                      (s0 + 0.46*U, b0 + 0.64*Wd), (s0 + 0.46*U, b0 + 0.3*Wd)]
            q = [side(k, *v) for v in pts]; r = [side(k, *v) for v in spiral]
            hook.append(f'M{f(q[0][0])} {f(q[0][1])}L{f(q[1][0])} {f(q[1][1])}')
            hook.append('M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in r))
        # the corner square of the band, with a smaller one inside
        c0 = side(k, L, b0); c1 = side(k, H - b0, b1)
        x0, x1 = sorted((c0[0], c1[0])); y0, y1 = sorted((c0[1], c1[1]))
        hook.append(f'M{f(x0)} {f(y0)}H{f(x1)}V{f(y1)}H{f(x0)}Z')
        mx, my, e = (x0 + x1)/2, (y0 + y1)/2, Wd*0.18
        hook.append(f'M{f(mx-e)} {f(my-e)}H{f(mx+e)}V{f(my+e)}H{f(mx-e)}Z')
    return (f'<path d="{"".join(dash)}" fill="none" stroke="#000" stroke-width="2.2"/>'
            f'<path d="{"".join(hook)}" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="square"/>')
def itera(cx, cy):
    p = 2*(H-17)/21.5        # lattice pitch
    s = p*0.86
    emb = {(i, j) for i, j in ITERA}
    out = []
    # the island lies along local x; centre the 20 x 6 block
    for i in range(-1, 23):
        for j in range(-8, 14):
            x = (i - 9.5)*p; y = (2.5 - j)*p
            if abs(x) > H-19 or abs(y) > H-19: continue
            if (i, j) in emb:
                out.append(rr(x, y, s, s*0.17)); continue
            if in_siger((x - y)/math.sqrt(2), (x + y)/math.sqrt(2), 7): continue
            d = min(max(abs(i-a), abs(j-b)) for a, b in emb)
            if d == 1: out.append(rr(x, y, p*0.34, p*0.08))
            elif d == 2 and (i+j) % 2 == 0: out.append(rr(x, y, p*0.22, p*0.05))
    return f'<g transform="translate({f(cx)} {f(cy)}) rotate(45)">{"".join(out)}</g>'
def bindes(cx, cy, s):
    # the Bina Desa logo simplified to one colour in a 100 x 100 box: sun, solar panel, catfish,
    # waves and the leaf ring; drawn by hand after frontend/static/img/logo/bina-desa.webp
    a1 = math.radians(-62); a2 = math.radians(150); r = 38
    p1 = (50+r*math.cos(a1), 56+r*math.sin(a1)); p2 = (50+r*math.cos(a2), 56+r*math.sin(a2))
    tip = (50+38*math.cos(math.radians(242)), 56+38*math.sin(math.radians(242)))
    ring = f'<path d="M{f(p1[0])} {f(p1[1])}A{r} {r} 0 1 1 {f(p2[0])} {f(p2[1])}" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round"/>'
    leaf = f'<path d="M{f(p2[0]-1)} {f(p2[1]+1)}A41 41 0 0 1 {f(tip[0])} {f(tip[1])}Q40 50 {f(p2[0]+2)} {f(p2[1]-3)}Z"/>'
    sun = '<circle cx="50" cy="17" r="8"/>'
    rays = ''.join(f'<path d="M{f(50+12*math.cos(math.radians(g)))} {f(17+12*math.sin(math.radians(g)))}L{f(50+16.5*math.cos(math.radians(g)))} {f(17+16.5*math.sin(math.radians(g)))}" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>' for g in (-90, -140, -40, 180, 0))
    panel = ''
    x0, y0, w, h, sk, g = 33, 30, 36, 15, 4, 1.4
    for i in range(4):
        for j in range(2):
            ax = x0+i*w/4+g/2; bx = x0+(i+1)*w/4-g/2; ay = y0+j*h/2+g/2; by = y0+(j+1)*h/2-g/2
            def q(x, y): return f'{f(x+sk*(1-(y-y0)/h)-sk/2)} {f(y)}'
            panel += f'<path d="M{q(ax,ay)}L{q(bx,ay)}L{q(bx,by)}L{q(ax,by)}Z"/>'
    fish = ('<path fill-rule="evenodd" d="M73 61C73 56 66 54.5 58 55.5C48 56.8 39 59 31 61L21 55L24.5 63.2L21 71L31 65C40 67.5 52 68.5 62 68C69 67.6 73 65.5 73 61Z'
            'M64.8 59.8a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0Z"/>'
            '<path d="M46 57L52 50.5L57 55.8Z"/>'
            '<path d="M72.5 62.5Q77 60 82 58.5M72.5 63.5Q77 64 81 67" fill="none" stroke="#000" stroke-width="1.1" stroke-linecap="round"/>')
    waves = ('<path d="M38 53Q61 44 85 55" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>'
             '<path d="M33 77Q55 85 76 73" fill="none" stroke="#000" stroke-width="3.4" stroke-linecap="round"/>')
    return f'<g id="b" transform="translate({f(cx-50*s)} {f(cy-56*s)}) scale({f(s)})">{ring}{leaf}{sun}{rays}{panel}{fish}{waves}</g>'
def siger_path():
    # siger as a solid silhouette, 100 wide with its base at y=0 and the middle spire at about
    # y=-44: a curved band and nine flame-like spires, the middle one tallest, the outer ones
    # leaning out; a line is cut through the band and a hole through each of the middle spires
    def top(x): return -11 - 7*(x/50)**2          # upper edge of the band
    H = {0: 33, 1: 28, 2: 24, 3: 20, 4: 16}
    LEAN = {0: 0, 1: 1, 2: 2.2, 3: 3.6, 4: 5.5}
    w = 11
    d = [f'M-50 {f(top(-50)+5)}Q0 12 50 {f(top(50)+5)}L50 {f(top(50))}']
    for k in range(4, -5, -1):
        xk = k*w; sg = (k > 0) - (k < 0); a = abs(k)
        xr = min(xk + w/2, 50); xl = max(xk - w/2, -50)
        tx = xk + sg*LEAN[a]; ty = top(xk) - H[a]
        d.append(f'C{f(xr-0.5)} {f(top(xr)-H[a]*0.45)} {f(tx+2.2)} {f(ty+H[a]*0.42)} {f(tx)} {f(ty)}')
        d.append(f'C{f(tx-2.2)} {f(ty+H[a]*0.42)} {f(xl+0.5)} {f(top(xl)-H[a]*0.45)} {f(xl)} {f(top(xl))}')
    d.append('Z')
    e = top(44) + 5
    cut = [f'M-44 {f(e)}Q0 -1.6 44 {f(e)}L44 {f(e+1.6)}Q0 0 -44 {f(e+1.6)}Z']
    for k in range(-2, 3):
        xk = k*w; sg = (k > 0) - (k < 0); y = top(xk) - H[abs(k)]*0.32
        cut.append(f'M{f(xk+sg*0.4-1.6)} {f(y)}a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0Z')
    return f'<path fill-rule="evenodd" d="{"".join(d)}{"".join(cut)}"/>'
BINDES = (1.38, 0)           # scale of the Bina Desa logo, and how far it sits below the centre
def ketupat(cx, cy, q, d=3):
    out = []
    for dx in range(-d, d+1):
        for sy in (-1, 1):
            dy = sy*(d-abs(dx))
            if dy == 0 and sy == 1: continue
            out.append(rr(cx+dx*q, cy+dy*q, q*0.74, q*0.16))
    for dx, dy in ((0,0),(1,0),(-1,0),(0,1),(0,-1)):
        out.append(rr(cx+dx*q, cy+dy*q, q*0.74, q*0.16))
    return ''.join(out)
def joint(cx, cy):
    # where four frames meet: a square of four siku (right-angle) hooks, as in the corners of
    # the draft, with a via in the middle: tapis meets circuit board
    a, g, k = 11, 2.5, 3.5; d = []
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        pts = [(sx*g, sy*a), (sx*a, sy*a), (sx*a, sy*g)]
        hook = [(sx*g, sy*a), (sx*g, sy*(a - k))]
        d.append('M' + 'L'.join(f'{f(cx+x)} {f(cy+y)}' for x, y in pts))
        d.append('M' + 'L'.join(f'{f(cx+x)} {f(cy+y)}' for x, y in hook))
        d.append(f'M{f(cx+sx*a)} {f(cy+sy*g)}L{f(cx+sx*(a-k))} {f(cy+sy*g)}')
    via = f'<path fill-rule="evenodd" d="M{f(cx-3)} {f(cy)}a3 3 0 1 0 6 0a3 3 0 1 0-6 0ZM{f(cx-1.3)} {f(cy)}a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0Z"/>'
    return f'<path d="{"".join(d)}" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="square"/>' + via
def trace(x1, y1, x2, y2):
    # dashed trace along a channel with a via in the middle
    out = []; n = 14
    for k in range(1, n):
        if k in (6, 7, 8): continue
        t = k/n; x = x1+(x2-x1)*t; y = y1+(y2-y1)*t
        out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="1.3"/>')
    mx, my = (x1+x2)/2, (y1+y2)/2
    out.append(f'<path fill-rule="evenodd" d="M{f(mx-4.2)} {f(my)}a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0ZM{f(mx-2)} {f(my)}a2 2 0 1 0 4 0a2 2 0 1 0-4 0Z"/>')
    return ''.join(out)
def tile():
    c = T/2; parts = []
    defs = (f'<defs><g id="k" transform="rotate(45)">{ketupat_frame()}</g>'
            f'<g id="s">{siger_path()}</g>{bindes(0, BINDES[1], BINDES[0])}<g id="q">{ketupat(0, 0, 10)}</g>'
            f'<g id="j">{joint(0, 0)}</g>'
            f'<mask id="m" maskUnits="userSpaceOnUse" x="-160" y="-160" width="320" height="320">'
            f'<rect x="-160" y="-160" width="320" height="320" fill="#fff"/>'
            f'<use href="#s" transform="translate(0 {f(-R+SIGER[1])}) scale({SIGER[0]/100:g})" stroke="#000" stroke-width="9" stroke-linejoin="round"/>'
            f'</mask></defs>')
    def framed(x, y): return f'<g transform="translate({f(x)} {f(y)})"><use href="#k" mask="url(#m)"/></g>'
    parts.append(defs)
    parts.append(itera(c, c))
    parts.append(framed(c, c))
    parts.append(f'<use href="#s" transform="translate({f(c)} {f(c-R+SIGER[1])}) scale({SIGER[0]/100:g})"/>')
    parts.append(f'<use href="#q" transform="translate({f(c)} {f(c+R-50)}) scale(.46)"/>')
    for x in (0, T):
        for y in (0, T):
            parts.append(framed(x, y) + f'<use href="#b" x="{x}" y="{y}"/>')
            parts.append(f'<use href="#s" transform="translate({x} {f(y-R+SIGER[1])}) scale({SIGER[0]/100:g})"/>')
            parts.append(f'<use href="#q" transform="translate({x} {f(y+R-50)}) scale(.42)"/>')
    for (x, y) in ((c, 0), (0, c), (T, c), (c, T)):
        parts.append(f'<use href="#j" x="{f(x)}" y="{f(y)}"/>')
    for (a, b) in (((c, 0), (0, c)), ((c, 0), (T, c)), ((0, c), (c, T)), ((T, c), (c, T))):
        parts.append(trace(a[0], a[1], b[0], b[1]))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T} {T}" width="{T}" height="{T}">{"".join(parts)}</svg>'
open(os.path.join(OUT, 'batik.svg'), 'w').write(tile())
# 4) sudut: a tapis corner ornament (siku) as in the corners of the draft: a kotak siku in the
#    corner, a band of pucuk rebung along each edge ending in a ketupat, and siku lines stepping
#    into the corner. Written once per corner (mirrored), since a CSS mask cannot flip an image.
def P(pts): return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts)
def corner():
    d = []; solid = []
    def both(pts, closed=False):          # draw on the top arm and mirrored on the left arm
        z = 'Z' if closed else ''
        d.append(P(pts) + z)
        if any(x != y for x, y in pts): d.append(P([(y, x) for x, y in pts]) + z)
    # 1) the corner: a kotak siku, an open square whose two ends hook inward to a solid core
    d.append(P([(17, 31), (3, 31), (3, 3), (31, 3), (31, 17)]))
    both([(31, 17), (24, 17), (24, 10), (17, 10)])
    solid.append('M13 13H21V21H13Z')
    # 2) along each arm: a band of pucuk rebung (bamboo shoots), a zigzag between two lines
    both([(37, 3), (88, 3)]); both([(37, 25), (88, 25)])
    zig = [(37, 25)]
    for i in range(5):
        x = 37 + i*10.2
        zig += [(x + 5.1, 8), (x + 10.2, 25)]
    both(zig)
    for i in range(5):
        x = 37 + i*10.2 + 5.1
        solid.append(f'M{f(x-1.5)} 17.5H{f(x+1.5)}V20.5H{f(x-1.5)}Z')
        solid.append(f'M17.5 {f(x-1.5)}V{f(x+1.5)}H20.5V{f(x-1.5)}Z')
    # 3) the arm ends in a ketupat with a smaller one inside and a pixel in the middle
    for r in (12, 6):
        both([(102, 14 - r), (102 + r, 14), (102, 14 + r), (102 - r, 14)], True)
    solid.append('M100.5 12.5H103.5V15.5H100.5Z'); solid.append('M12.5 100.5H15.5V103.5H12.5Z')
    # 4) in the inner corner: two siku (right-angle) lines stepping in, ending in a solid square
    both([(37, 52), (37, 37), (52, 37)])
    both([(45, 52), (45, 45), (52, 45)])
    solid.append('M50 50H56V56H50Z')
    return (f'<path d="{"".join(d)}" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="square" stroke-miterlimit="2"/>'
            f'<path d="{"".join(solid)}"/>')
SUDUT = {'kiri-atas': '', 'kanan-atas': 'translate(120 0) scale(-1 1)',
         'kiri-bawah': 'translate(0 120) scale(1 -1)', 'kanan-bawah': 'translate(120 120) scale(-1 -1)'}
for name, tf in SUDUT.items():
    g = f'<g transform="{tf}">{corner()}</g>' if tf else corner()
    open(os.path.join(OUT, f'sudut-{name}.svg'), 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">{g}</svg>')
for f in ['batik.svg', 'medali.svg', 'pita.svg'] + [f'sudut-{n}.svg' for n in SUDUT]:
    print(f, os.path.getsize(os.path.join(OUT, f)), 'bytes')
