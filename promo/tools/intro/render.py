import os
# Renders the story intro video frames (1920x1080, 30 fps) in parallel chunks.
import sys, os, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1920, 1080, 30
DUR = 97.0
D = os.path.dirname(os.path.abspath(__file__))

# shot: key, t0, t1, (z0, z1), (cx0, cy0), (cx1, cy1), transition-in, transition length, particle colour, extra
SHOTS = [
    ('s01', 0.0, 12.0, (1.18, 1.04), (.5, .36), (.5, .56), 'black', 1.4, (255, 220, 140), {}),
    ('s02', 12.0, 25.0, (1.04, 1.18), (.5, .5), (.4, .56), 'fade', 1.2, (255, 200, 120), {}),
    ('s03', 25.0, 29.0, (1.28, 1.08), (.5, .45), (.5, .5), 'glitch', 0.6, (200, 200, 210), {'glitchy': 1, 'shake': 6}),
    ('s04', 29.0, 38.8, (1.02, 1.2), (.5, .62), (.5, .42), 'glitch', 0.45, (190, 120, 255), {'flick': 1}),
    ('s05a', 38.8, 42.4, (1.14, 1.14), (.38, .5), (.62, .5), 'fade', 0.8, (220, 220, 220), {'desat': (0.0, 0.75)}),
    ('s05b', 42.4, 46.0, (1.16, 1.04), (.5, .5), (.5, .5), 'fade', 0.8, (200, 200, 220), {'desat': (0.25, 0.85)}),
    ('s05c', 46.0, 49.8, (1.04, 1.16), (.5, .5), (.5, .45), 'fade', 0.8, (180, 210, 220), {'desat': (0.35, 0.95), 'out': 0.8}),
    ('s06', 49.8, 63.4, (1.0, 1.24), (.5, .5), (.5, .45), 'flash', 0.9, (120, 240, 255), {'shake_at': (50.2, 52.0, 7)}),
    ('s07', 63.4, 68.8, (1.06, 1.22), (.5, .5), (.5, .42), 'fade', 1.4, (255, 210, 110), {}),
    ('s08a', 68.8, 70.8, (1.22, 1.06), (.5, .45), (.5, .45), 'punch', 0.12, (255, 220, 140), {}),
    ('s08b', 70.8, 72.8, (1.22, 1.06), (.5, .45), (.5, .45), 'punch', 0.12, (255, 220, 140), {}),
    ('s08c', 72.8, 75.0, (1.22, 1.06), (.5, .55), (.5, .55), 'punch', 0.12, (255, 210, 120), {}),
    ('s09', 75.0, 83.4, (1.3, 1.02), (.5, .42), (.5, .5), 'flash', 0.35, (255, 240, 170), {}),
    ('s10', 83.4, 97.0, (1.0, 1.1), (.5, .55), (.5, .5), 'flash', 0.5, (255, 220, 140), {}),
]
LOGO_T = 86.4
END_FADE = (95.4, 97.0)

def ease(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)

def load():
    G = {}
    for s in SHOTS:
        im = Image.open(f'{D}/up/{s[0]}.png').convert('RGB')
        G[s[0]] = im
    G['s10blur'] = G['s10'].filter(ImageFilter.GaussianBlur(14))
    return G

def kb(im, z, cx, cy, sx=0, sy=0):
    iw, ih = im.size; base = max(W / iw, H / ih)
    cw, ch = W / (base * z), H / (base * z)
    x = min(max(cx * iw - cw / 2, 0), iw - cw) + sx; y = min(max(cy * ih - ch / 2, 0), ih - ch) + sy
    return np.asarray(im.transform((W, H), Image.EXTENT, (x, y, x + cw, y + ch), Image.BILINEAR)).astype(np.float32)

def shot_frame(G, s, t, blur=False):
    k, t0, t1, (z0, z1), (cx0, cy0), (cx1, cy1), tr, tl, pc, ex = s
    u = (t - t0) / (t1 - t0); e = u  # linear for steady camera, eased start for punches
    if tr == 'punch' or k == 's03': e = 1 - (1 - min(1, u * 1.6)) ** 3 if u < 1 / 1.6 else 1
    z = z0 + (z1 - z0) * e; cx = cx0 + (cx1 - cx0) * u; cy = cy0 + (cy1 - cy0) * u
    sx = sy = 0
    if 'shake' in ex: a = ex['shake'] * max(0, 1 - (t - t0) / 2.5); sx, sy = a * math.sin(t * 61), a * math.cos(t * 47)
    if 'shake_at' in ex:
        a0, a1, amp = ex['shake_at']
        if a0 <= t < a1: a = amp * (1 - (t - a0) / (a1 - a0)); sx, sy = a * math.sin(t * 57), a * math.cos(t * 43)
    if k == 's10' and t >= LOGO_T:
        q = t - LOGO_T
        if q < 0.5: a = 14 * (1 - q / 0.5); sx, sy = a * math.sin(t * 70), a * math.cos(t * 53)
    f = kb(G[k], z, cx, cy, sx, sy)
    if k == 's10' and t >= LOGO_T - 0.05:
        b = ease((t - LOGO_T + 0.05) / 0.35)
        fb = kb(G['s10blur'], z, cx, cy, sx, sy)
        f = f * (1 - b) + fb * b * 1.0
        f *= (1 - 0.45 * b)
    if 'desat' in ex:
        d0, d1 = ex['desat']; d = d0 + (d1 - d0) * ease(u)
        g = f.mean(axis=2, keepdims=True); f = f * (1 - d) + g * d
        f *= (1 - 0.15 * d)
    if ex.get('glitchy'):
        q = t - t0
        if q < 0.7 or 1.9 < q < 2.15 or 3.2 < q < 3.35: f = glitch(f, 1.0 if q < 0.7 else 0.6, int(t * 30))
    if ex.get('flick'):
        q = t - t0
        if 3.0 < q < 3.12 or 6.4 < q < 6.5: f = glitch(f, 0.45, int(t * 30))
    return f

rng0 = np.random.default_rng(7)
def glitch(f, s, seed):
    r = np.random.default_rng(seed); out = f.copy()
    k = int(24 * s); out[..., 0] = np.roll(f[..., 0], k, axis=1); out[..., 2] = np.roll(f[..., 2], -k, axis=1)
    for _ in range(int(14 * s)):
        y = r.integers(0, H - 40); h = r.integers(6, 60); dx = int(r.integers(-160, 160) * s)
        out[y:y + h] = np.roll(out[y:y + h], dx, axis=1)
        if r.random() < 0.35: out[y:y + h, :, r.integers(0, 3)] *= 1.6
    for _ in range(int(6 * s)):
        y, x = r.integers(0, H - 80), r.integers(0, W - 200); out[y:y + r.integers(10, 80), x:x + r.integers(40, 260)] = r.choice([[255, 0, 80], [0, 255, 210], [255, 255, 255], [20, 20, 30]])
    out[::3] *= 0.82
    return np.clip(out, 0, 255)

# particles: soft drifting motes at three depths (parallax), additive
P = [dict(x=rng0.random() * W, y=rng0.random() * H, d=rng0.choice([0.5, 1.0, 1.8]), ph=rng0.random() * 6.28, sp=rng0.uniform(12, 40)) for _ in range(70)]
def dot(r):
    yy, xx = np.mgrid[-r:r + 1, -r:r + 1]; return np.clip(1 - np.sqrt(xx ** 2 + yy ** 2) / r, 0, 1) ** 2
DOTS = {0.5: dot(5), 1.0: dot(9), 1.8: dot(16)}
def particles(f, t, col, amt=1.0):
    c = np.array(col, np.float32) / 255
    for p in P:
        d = p['d']; s = DOTS[d]; r = s.shape[0] // 2
        x = (p['x'] + math.sin(t * 0.6 + p['ph']) * 30 * d + t * 8 * d) % (W + 40) - 20
        y = (p['y'] - t * p['sp'] * d) % (H + 40) - 20
        tw = (0.55 + 0.45 * math.sin(t * 2.3 + p['ph'] * 3)) * amt * (0.5 if d == 1.8 else 0.8)
        xi, yi = int(x) - r, int(y) - r
        x0, y0, x1, y1 = max(xi, 0), max(yi, 0), min(xi + 2 * r + 1, W), min(yi + 2 * r + 1, H)
        if x1 <= x0 or y1 <= y0: continue
        a = s[y0 - yi:y1 - yi, x0 - xi:x1 - xi, None] * tw * 255
        f[y0:y1, x0:x1] += a * c
    return f

yy, xx = np.mgrid[0:H, 0:W]
VIG = (1 - 0.42 * np.clip(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.72)) ** 2, 0, 1.2) ** 1.4)[..., None].astype(np.float32)
GRAIN = [rng0.normal(0, 2.2, (H, W, 1)).astype(np.float32) for _ in range(8)]

def make_logo():
    F = f'{D}/LilitaOne.ttf'
    big, small, tag = ImageFont.truetype(F, 250), ImageFont.truetype(F, 78), ImageFont.truetype(F, 54)
    L = Image.new('RGBA', (1600, 620), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    def gold_text(xy, text, font, stroke):
        m = Image.new('L', L.size, 0); ImageDraw.Draw(m).text(xy, text, font=font, anchor='mm', fill=255)
        bb = m.getbbox(); grad = Image.new('RGBA', L.size)
        g = np.zeros((L.size[1], L.size[0], 4), np.uint8)
        for y in range(bb[1], bb[3]):
            v = (y - bb[1]) / max(1, bb[3] - bb[1])
            col = np.array([255, 246, 170]) * (1 - v) + np.array([255, 150, 30]) * v if v > 0.5 else np.array([255, 250, 200]) * (1 - v * 2) + np.array([255, 212, 71]) * v * 2
            g[y, :, :3] = col; g[y, :, 3] = 255
        grad = Image.fromarray(g); out = Image.new('RGBA', L.size, (0, 0, 0, 0)); out.paste(grad, (0, 0), m)
        return out
    def outline(xy, text, font, w, col):
        o = Image.new('RGBA', L.size, (0, 0, 0, 0)); ImageDraw.Draw(o).text(xy, text, font=font, anchor='mm', fill=col, stroke_width=w, stroke_fill=col); return o
    glow = Image.new('RGBA', L.size, (0, 0, 0, 0))
    for xy, txt, fnt, w in [((800, 120), 'THE ADVENTURES OF', small, 10), ((800, 320), 'RETRO', big, 18)]:
        glow.alpha_composite(outline(xy, txt, fnt, w + 16, (255, 120, 40, 255)))
    glow = glow.filter(ImageFilter.GaussianBlur(24))
    L.alpha_composite(glow)
    for xy, txt, fnt, w in [((800, 120), 'THE ADVENTURES OF', small, 10), ((800, 320), 'RETRO', big, 18)]:
        sh = outline((xy[0], xy[1] + 14), txt, fnt, w, (60, 8, 20, 255)); L.alpha_composite(sh)
        L.alpha_composite(outline(xy, txt, fnt, w, (138, 27, 43, 255)))
        L.alpha_composite(gold_text(xy, txt, fnt, w))
    # PRESS PLAY tag with a play triangle
    T = Image.new('RGBA', (700, 120), (0, 0, 0, 0)); td = ImageDraw.Draw(T)
    td.rounded_rectangle((10, 10, 690, 110), 50, fill=(255, 61, 110, 235), outline=(255, 212, 71, 255), width=6)
    TAGTXT = os.environ.get('TAG', 'PRESS PLAY')
    if TAGTXT == 'PRESS PLAY': td.polygon([(70, 34), (70, 86), (116, 60)], fill=(255, 255, 255, 255))
    td.text((400 if TAGTXT == 'PRESS PLAY' else 350, 60), TAGTXT, font=tag, anchor='mm', fill=(255, 255, 255, 255), stroke_width=4, stroke_fill=(120, 10, 50, 255))
    return np.asarray(L).astype(np.float32), np.asarray(T).astype(np.float32)

def over(f, im, cx, cy, sc=1.0, alpha=1.0):
    if sc != 1.0:
        pil = Image.fromarray(im.astype(np.uint8)); pil = pil.resize((max(1, int(pil.width * sc)), max(1, int(pil.height * sc))), Image.BILINEAR); im = np.asarray(pil).astype(np.float32)
    h, w = im.shape[:2]; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    sx0, sy0 = max(0, -x0), max(0, -y0); x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(W, x0 + w - sx0), min(H, y0 + h - sy0)
    if x1 <= x0 or y1 <= y0: return f
    src = im[sy0:sy0 + (y1 - y0), sx0:sx0 + (x1 - x0)]; a = src[..., 3:4] / 255 * alpha
    f[y0:y1, x0:x1] = f[y0:y1, x0:x1] * (1 - a) + src[..., :3] * a
    return f

def frame(G, LOGO, TAG, t, n):
    i = max(j for j, s in enumerate(SHOTS) if s[1] <= t)
    s = SHOTS[i]; k, t0, t1, z, c0, c1, tr, tl, pc, ex = s
    f = shot_frame(G, s, t)
    q = t - t0
    if q < tl and i > 0:
        a = ease(q / tl); prev = SHOTS[i - 1]
        if tr == 'fade': f = shot_frame(G, prev, t) * (1 - a) + f * a
        elif tr == 'glitch':
            if q < tl * 0.5: f = glitch(shot_frame(G, prev, t), 1.2, n)
            else: f = glitch(f, 1.2 * (1 - a), n)
        elif tr == 'flash': f = f + (255 - f) * (1 - a) ** 1.5
        elif tr == 'punch': f = f + (255 - f) * (1 - a) * 0.7
    if tr == 'black' and q < tl: f = f * ease(q / tl)
    if 'out' in ex and t > t1 - ex['out']: f = f * (1 - 0.7 * ease((t - (t1 - ex['out'])) / ex['out']))
    if k == 's06' and q < 0.9: f = f * ease(q / 0.5) + 255 * max(0, 1 - abs(q - 0.4) / 0.45) * 0.9
    amt = 0.5 if k.startswith('s05') else 1.0
    f = particles(f, t, pc, amt)
    # logo slam
    if k == 's10' and t >= LOGO_T:
        q2 = t - LOGO_T; sc = 1.0 + 0.5 * (1 - ease(q2 / 0.22)); al = min(1, q2 / 0.12)
        f = over(f, LOGO, W / 2, H * 0.42, sc, al)
        if q2 < 0.25: f = f + (255 - f) * (1 - q2 / 0.25) * 0.6
        if q2 > 1.0:
            pa = min(1, (q2 - 1.0) / 0.4); pulse = 1 + 0.04 * math.sin((q2 - 1.0) * 5)
            f = over(f, TAG, W / 2, H * 0.8, pulse, pa)
    f = f * VIG + GRAIN[n % 8]
    if t > END_FADE[0]: f = f * (1 - ease((t - END_FADE[0]) / (END_FADE[1] - END_FADE[0])))
    return np.clip(f, 0, 255).astype(np.uint8)

def render(n0, n1, out):
    G = load(); LOGO, TAG = make_logo()
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for n in range(n0, n1):
        p.stdin.write(frame(G, LOGO, TAG, n / FPS, n).tobytes())
    p.stdin.close(); p.wait()

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'still':
        G = load(); LOGO, TAG = make_logo()
        for t in map(float, sys.argv[2:]): Image.fromarray(frame(G, LOGO, TAG, t, int(t * FPS))).save(f'{D}/still_{t:05.1f}.jpg', quality=88)
    else:
        a, b, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; render(a, b, out)
