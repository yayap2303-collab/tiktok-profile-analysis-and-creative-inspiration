"""Contact sheet: python3 tools/sheet.py DIR OUTPREFIX [cols] [per_sheet] [thumb_w]"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
per = int(sys.argv[4]) if len(sys.argv) > 4 else 12
tw = int(sys.argv[5]) if len(sys.argv) > 5 else 300
files = sorted(glob.glob(os.path.join(d, '*.jpg')))
th = int(tw * 1920 / 1080)
try: font = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'engine', 'fonts', 'TikTokSans-VF.ttf'), 20)
except Exception: font = ImageFont.load_default()
for si in range(0, len(files), per):
    chunk = files[si:si + per]; rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, rows * (th + 26)), (20, 20, 20)); dr = ImageDraw.Draw(sheet)
    for i, f in enumerate(chunk):
        im = Image.open(f).convert('RGB').resize((tw, th), Image.LANCZOS)
        x, y = (i % cols) * tw, (i // cols) * (th + 26)
        sheet.paste(im, (x, y + 26)); dr.text((x + 4, y + 2), os.path.basename(f)[2:-4], fill=(255, 255, 0), font=font)
    sheet.save(f'{out}_{si // per}.jpg', quality=85)
print('sheets', (len(files) + per - 1) // per)
