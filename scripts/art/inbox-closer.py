"""Paints Inbox Closer's two scenes in code (no stock or generated pictures).
Morning: the flag is up and letters are flying in. Evening: the flag is down, nobody is waiting.
Run: python3 scripts/art/inbox-closer.py   ->  public/inbox-closer/day.webp, night.webp"""
import os
import numpy as np
from PIL import Image, ImageDraw

W, H = 720, 400
OUT = os.path.join(os.path.dirname(__file__), "../../public/inbox-closer")
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float)
rgb = lambda s: tuple(int(v) for v in hx(s))
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
bay = np.tile(B, (H // 4, W // 4))
yy, xx = np.mgrid[0:H, 0:W]


def scene(night):
    R = np.random.default_rng(7)

    def noise(w, h, sx, sy):
        g = R.random((int(h / sy) + 3, int(w / sx) + 3)); y = np.arange(h) / sy; x = np.arange(w) / sx
        yi, xi = y.astype(int), x.astype(int); fy = y - yi; fx = x - xi
        fy = (fy * fy * (3 - 2 * fy))[:, None]; fx = (fx * fx * (3 - 2 * fx))[None]
        a, b, c, d = g[np.ix_(yi, xi)], g[np.ix_(yi, xi + 1)], g[np.ix_(yi + 1, xi)], g[np.ix_(yi + 1, xi + 1)]
        return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

    fbm = lambda s, r=1: sum(noise(W, H, s / 2 ** k * r, s / 2 ** k) / 2 ** (k + 1) for k in range(5))

    def ramp(v, cols):
        n = len(cols) - 1
        return np.array([hx(c) for c in cols])[np.clip(np.floor(v * n + .5 + bay * .9), 0, n).astype(int)]

    sky = ['#0a1230', '#0f1b45', '#16285e', '#21397a', '#345196', '#5573ad', '#8a94b4', '#c9a58f'] if night else \
          ['#4f97ee', '#66a8f3', '#80b9f6', '#9bcaf8', '#b7daf9', '#d2e7f8', '#ebf0ea', '#fdebc4']
    im = ramp(np.clip(yy / 262, 0, 1), sky)
    if night:
        for _ in range(150):
            x, y = R.integers(0, W), int(R.random() ** 1.5 * 190); im[y, x] = hx(['#ffffff', '#cfdcff', '#8fa6dd'][R.integers(0, 3)])
        for _ in range(9):
            x, y = R.integers(4, W - 4), R.integers(6, 130); im[y - 1:y + 2, x] = hx('#e9efff'); im[y, x - 1:x + 2] = hx('#e9efff')
        d = np.hypot(xx - 128, yy - 74); im[(d < 34) & (bay > d / 34 - .55)] = hx('#23397a')
        im[d < 19] = hx('#fff3d2'); im[np.hypot(xx - 136, yy - 69) < 17] = hx('#16285e')
    # clouds, heaped at the sides so the headline sits in open sky
    f = fbm(96, 1.7); edge = np.abs(xx / W - .5) * 2
    c = f * 1.3 - .62 + (yy - (190 - 80 * edge ** 1.3)) / 300 + edge ** 3 * .22
    m = (c > 0) & (yy < 262); lit = np.clip(.4 + (f - np.pad(f, ((7, 0), (7, 0)), mode='edge')[:H, :W]) * 3.4 + c, 0, 1)
    cl = ramp(1 - lit, ['#5670ae', '#435c9c', '#324a88', '#263b74', '#1d2f62'] if night else ['#ffffff', '#fffdf7', '#f1f6fb', '#d5e6f7', '#b4d2f2']); im[m] = cl[m]

    def hill(base, amp, s, cols, k=.7):
        n = noise(W, 2, s, 2)[0] * amp + noise(W, 2, s / 3, 2)[0] * amp * .3; top = base - n; q = yy >= top[None]
        v = np.clip((yy - top[None]) / 60 + (fbm(26, 2) - .5) * k, 0, 1); im[q] = ramp(v, cols)[q]; return top

    if night:
        hill(262, 44, 150, ['#3a4f86', '#31457a', '#293b6c']); hill(278, 38, 110, ['#263a63', '#1f3156', '#19294a'])
        ridge = hill(298, 30, 190, ['#2f3f55', '#273650', '#1f2c45', '#18233a'])
    else:
        hill(262, 44, 150, ['#a7c6ea', '#93b7e2', '#80a8d9']); hill(278, 38, 110, ['#8fbfa8', '#74ad90', '#5b9a79'])
        ridge = hill(298, 30, 190, ['#e8cb74', '#dfb956', '#d2a43f', '#c08f2f'])

    def blob(cx, cy, r, col, sq=1.):
        im[((yy - cy) ** 2 + ((xx - cx) * sq) ** 2) <= r * r] = hx(col)
    # a line of trees and a small house on the ridge
    trees = ['#101d38', '#16264a', '#1c2f58'] if night else ['#2c6b4b', '#3a7f59', '#4c9368']
    for x0, x1, n in ((8, 120, 15), (610, 716, 13), (300, 356, 6)):
        for _ in range(n):
            x = R.integers(x0, x1); y = ridge[min(W - 1, x)] + R.integers(-1, 5); s = R.uniform(5, 9)
            for k in range(5): blob(x + R.uniform(-s, s) * .7, y - R.uniform(0, s * 1.6), s * .75, trees[min(k // 2, 2)])
    p = Image.fromarray(im.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(p); d.fontmode = '1'
    hx0 = 196; hy = int(ridge[hx0]) + 8
    wall, roof, win = ('#2b3a63', '#141f3d', '#ffd27a') if night else ('#fffaf0', '#c4502f', '#7fb0e6')
    d.rectangle([hx0 - 15, hy - 17, hx0 + 15, hy], fill=rgb(wall)); d.polygon([(hx0 - 20, hy - 17), (hx0, hy - 32), (hx0 + 20, hy - 17)], fill=rgb(roof))
    d.rectangle([hx0 + 8, hy - 31, hx0 + 12, hy - 22], fill=rgb(roof))
    for wx in (-9, 4): d.rectangle([hx0 + wx, hy - 12, hx0 + wx + 5, hy - 6], fill=rgb(win))
    im = np.array(p).astype(float)
    # the lane, winding down to the mailbox
    for y in range(int(ridge.min()) + 26, H):
        t = (y - 270) / (H - 270); cx = 420 + 130 * np.sin(t * 2.5 + .35) * (1 - t * .3) - 60 * (1 - t); w = 3 + 34 * max(0, t) ** 1.5
        a, b = int(max(0, cx - w)), int(min(W, cx + w)); q = im[y, a:b]
        cols = ['#3a4866', '#34415e'] if night else ['#f4e2b4', '#ead3a0']
        q[:] = np.array([hx(cols[int(v > 0)]) for v in bay[y, a:b]])
    lane = lambda x, y: abs(x - (420 + 130 * np.sin((y - 270) / (H - 270) * 2.5 + .35) * (1 - (y - 270) / (H - 270) * .3) - 60 * (1 - (y - 270) / (H - 270)))) < 5 + 34 * max(0, (y - 270) / (H - 270)) ** 1.5
    # wheat, far to near, with a few cornflowers and poppies
    G = [['#46597c', '#3b4d6e', '#536890'], ['#33456a', '#2a3a5c', '#40547c'], ['#22314f', '#1b2843', '#2d3f64']] if night else \
        [['#edcf7c', '#d9b04c', '#f6dd96'], ['#e2b64a', '#c9952f', '#f2cd69'], ['#cf9a32', '#ad7a22', '#e9bd55']]
    ears = '#6c83b0' if night else '#fbe7a8'

    def wheat(y0, y1):
        for y in range(y0, y1, 2):
            t = (y - 292) / (H - 292); lay = min(2, int(max(0, t) * 3))
            for _ in range(int(170 - 60 * t)):
                x = int(R.integers(-4, W + 4)); 
                if lane(x, min(y, H - 1)) and y < H + 6: continue
                h = R.uniform(6, 10) + max(0, t) * 24; lean = R.uniform(-3, 7) * (.4 + t); col = hx(G[lay][R.integers(0, 3)]); wd = 1 + int(t * 1.7)
                n_ = int(h)
                for i in range(n_):
                    u = i / n_; X, Y = int(x + lean * u * u), int(y - i)
                    if 0 <= Y < H and 0 <= X < W: im[Y, X:min(W, X + (wd if u < .7 else 1))] = col
                if R.random() < .33:
                    X, Y = int(x + lean), int(y - h); im[max(0, Y - 2):max(0, Y + 2 + int(t * 3)), max(0, X):max(0, X + 1 + int(t * 1.4))] = hx(ears)
                elif R.random() < .035 and t > .12:
                    fl = [('#7f97d8', '#56699f'), ('#9a6a86', '#6d4a68')] if night else [('#4f7df0', '#2c55c4'), ('#ee5a3a', '#b8361f')]
                    a, b = fl[R.integers(0, 2)]; X, Y, r = x + lean, y - h, 1.6 + t * 2.4; blob(X, Y, r, b); blob(X - .4, Y - .6, r * .62, a)
    wheat(290, 372)

    # the mailbox
    p = Image.fromarray(im.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(p); d.fontmode = '1'
    C = dict(post='#2a2438', post2='#393050', body='#2f56b8', hi='#4a76db', lo='#1f3b85', door='#264aa3', in_='#0d1838', flag='#a4402f', flag2='#7c2e24', line='#16295f') if night else \
        dict(post='#8a5a34', post2='#a8733f', body='#2a6ff0', hi='#6ea3ff', lo='#1a50bd', door='#3c80f8', in_='#0f2a66', flag='#e2492d', flag2='#b23420', line='#123f9c')
    x, y = 520, 236
    d.rectangle([x + 36, y + 50, x + 47, H], fill=rgb(C['post'])); d.rectangle([x + 36, y + 50, x + 40, H], fill=rgb(C['post2']))
    d.rectangle([x + 26, y + 50, x + 74, y + 55], fill=rgb(C['post']))
    r = 22  # half-round top, seen from the side with the door on the left
    d.rectangle([x + r, y + r - 22, x + 104, y + 50], fill=rgb(C['body'])); d.pieslice([x + 104 - 14, y, x + 104 + 14, y + 44], 270, 360, fill=rgb(C['body'])); d.rectangle([x + 104, y + 22, x + 118, y + 50], fill=rgb(C['body']))
    d.rectangle([x + r, y, x + 106, y + 5], fill=rgb(C['hi'])); d.rectangle([x + r, y + 44, x + 118, y + 50], fill=rgb(C['lo']))
    for k in range(3): d.line([x + 58 + k * 16, y + 9, x + 58 + k * 16, y + 41], fill=rgb(C['lo']))
    d.pieslice([x, y, x + 44, y + 44], 180, 360, fill=rgb(C['door'])); d.rectangle([x, y + 22, x + 44, y + 50], fill=rgb(C['door']))
    d.arc([x, y, x + 44, y + 44], 180, 360, fill=rgb(C['line'])); d.line([x, y + 22, x, y + 50], fill=rgb(C['line'])); d.line([x + 44, y + 22, x + 44, y + 50], fill=rgb(C['line'])); d.line([x, y + 50, x + 118, y + 50], fill=rgb(C['line']))
    if night:   # shut, with a tick on the door; flag down
        d.line([x + 13, y + 29, x + 20, y + 36, x + 32, y + 20], fill=rgb('#ffd27a'), width=4)
        d.rectangle([x + 78, y + 26, x + 108, y + 30], fill=rgb(C['flag2'])); d.rectangle([x + 96, y + 22, x + 110, y + 34], fill=rgb(C['flag']))
    else:       # open, stuffed with letters; flag up
        d.pieslice([x + 4, y + 4, x + 40, y + 42], 180, 360, fill=rgb(C['in_'])); d.rectangle([x + 4, y + 22, x + 40, y + 46], fill=rgb(C['in_']))
        for k, (dx, dy, co) in enumerate(((-16, 10, '#dfe9f8'), (-24, 19, '#ffffff'), (-13, 29, '#eef4fd'))):
            X, Y = x + dx, y + dy; d.polygon([(X, Y + 3), (X + 44, Y), (X + 46, Y + 14), (X + 2, Y + 18)], fill=rgb(co), outline=rgb('#9fb9de')); d.line([(X, Y + 3), (X + 24, Y + 11), (X + 44, Y)], fill=rgb('#9fb9de'))
        d.polygon([(x - 6, y + 50), (x + 44, y + 50), (x + 34, y + 60), (x - 22, y + 60)], fill=rgb(C['lo']))
        d.rectangle([x + 84, y - 28, x + 88, y + 26], fill=rgb(C['flag2'])); d.rectangle([x + 84, y - 30, x + 110, y - 13], fill=rgb(C['flag']))

        def letter(cx, cy, s, a, seal=False):
            ca, sa = np.cos(a), np.sin(a); P = lambda u, v: (cx + (u * ca - v * sa) * s, cy + (u * sa + v * ca) * s)
            d.polygon([P(-1, -.66), P(1, -.66), P(1, .66), P(-1, .66)], fill=rgb('#ffffff'), outline=rgb('#7ea6df'))
            d.polygon([P(-1, .1), P(1, .1), P(1, .66), P(-1, .66)], fill=rgb('#e3eefc')); d.line([P(-1, -.66), P(0, .12), P(1, -.66)], fill=rgb('#5f8fd6'), width=1 if s < 13 else 2)
            d.line([P(-1, -.66), P(1, -.66), P(1, .66), P(-1, .66), P(-1, -.66)], fill=rgb('#7ea6df'))
            if seal: q = P(0, .1); d.ellipse([q[0] - s * .2, q[1] - s * .2, q[0] + s * .2, q[1] + s * .2], fill=rgb('#e2492d'))
            for k in (1, 2): 
                a0 = P(-1.25 - k * .12, -.3 + k * .28); a1 = P(-1.75 - k * .3, -.3 + k * .28); d.line([a0, a1], fill=rgb('#ffffff'))
        for a in ((92, 196, 17, .22, True), (168, 236, 11, .12), (262, 214, 9, -.1), (330, 246, 12, .2), (410, 226, 15, .3, True), (470, 252, 10, .35), (38, 118, 12, -.2), (640, 150, 14, 2.75), (686, 214, 10, 2.9), (590, 206, 11, 2.6)): letter(*a)
    im = np.array(p).astype(float); keep = im.copy(); wheat(372, H + 34)
    if not night: pass
    return Image.fromarray(im.clip(0, 255).astype('uint8'))


os.makedirs(OUT, exist_ok=True)
for name, night in (('day', False), ('night', True)):
    a = scene(night); a.resize((W * 3, H * 3), Image.NEAREST).save(f"{OUT}/{name}.webp", lossless=True, quality=100, method=6)
    print(name, os.path.getsize(f"{OUT}/{name}.webp") // 1024, 'KB')
