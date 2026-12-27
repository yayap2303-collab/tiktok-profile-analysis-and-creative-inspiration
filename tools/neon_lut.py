"""Neon colour table (.cube) for videos that were rendered before the picture engine had the neon look.
Same maths as the `neon` step in engine/src/post.js: purer hues, brighter mid-tones, natural skin.
usage: python3 tools/neon_lut.py out.cube [strength 0..1] [contrast] [lift]"""
import sys, numpy as np
out = sys.argv[1]; neon = float(sys.argv[2]) if len(sys.argv) > 2 else 0.55; con = float(sys.argv[3]) if len(sys.argv) > 3 else 0.10; lift = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
N = 49
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
g = np.linspace(0, 1, N); b, gr, r = np.meshgrid(g, g, g, indexing='ij'); c = np.stack([r, gr, b], -1).reshape(-1, 3)
def f(c):
    mx, mn = c.max(1), c.min(1); sat = (mx - mn) / np.maximum(mx, 1e-3); R, G, B = c.T
    hu = (G - B) / np.maximum(R - B, 1e-3); skin = (G <= R) * (B <= G) * sst(.24, .34, hu) * (1 - sst(.62, .74, hu)) * (1 - sst(.52, .66, sat))
    k = neon * sst(.10, .46, sat) * (1 - .85 * skin); pure = (c - .62 * mn[:, None]) * (mx / np.maximum(mx - mn * .62, 1e-3))[:, None]
    q = c + (pure - c) * k[:, None]; q *= (1 + .34 * k * (1 - mx) * sst(.08, .35, mx))[:, None]
    # warm, lively skin (the old picture made it a bit gray)
    hs = (G <= R) * (B <= G) * sst(.20, .32, hu) * (1 - sst(.66, .80, hu)) * sst(.06, .16, sat) * (1 - sst(.52, .66, sat)); m = q.mean(1, keepdims=True); q = q + (q - m) * (.30 * hs)[:, None]; q *= (1 + .16 * hs * (1 - mx))[:, None]; q[:, 0] += .022 * hs * (1 - mx)
    q = np.clip(q, 0, 1); q = q + (q * q * (3 - 2 * q) - q) * con; return np.clip(q + lift * q * (1 - q), 0, 1)
v = f(c)
with open(out, 'w') as fh:
    fh.write(f'TITLE "neon"\nLUT_3D_SIZE {N}\n'); np.savetxt(fh, v, fmt='%.5f')
print(out, v.shape)
