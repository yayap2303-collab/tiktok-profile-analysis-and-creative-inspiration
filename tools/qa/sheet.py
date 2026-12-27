import sys, os
from PIL import Image, ImageDraw
src, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(f for f in os.listdir(src) if f.endswith('.jpg'))
sel = sys.argv[4].split(',') if len(sys.argv) > 4 else None
if sel: fs = [f for f in fs if any(s in f for s in sel)]
W, H = 270, 480
rows = (len(fs) + cols - 1) // cols
sh = Image.new('RGB', (cols * W, rows * (H + 22)), 'white'); d = ImageDraw.Draw(sh)
for i, f in enumerate(fs):
    im = Image.open(os.path.join(src, f)).convert('RGB').resize((W, H))
    x, y = (i % cols) * W, (i // cols) * (H + 22)
    sh.paste(im, (x, y + 22)); d.text((x + 4, y + 4), f[2:-4], fill='black')
sh.save(out, quality=80); print(out, len(fs))
