import os
import glob
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STILLS_DIR = os.path.join(ROOT, "out", "pigwar_5s_stills")
OUT_PATH = os.path.join(ROOT, "out", "pigwar_5s_contact_sheet.jpg")

files = sorted(glob.glob(os.path.join(STILLS_DIR, "*.jpg")))
print(f"Found {len(files)} stills in {STILLS_DIR}.")

if not files:
    print("No stills found.")
    exit(0)

# 4 columns grid for high legibility
cols = 4
rows = (len(files) + cols - 1) // cols

thumb_w = 360
thumb_h = 640
header_h = 40

cell_w = thumb_w
cell_h = thumb_h + header_h

sheet_w = cols * cell_w
sheet_h = rows * cell_h

sheet = Image.new("RGB", (sheet_w, sheet_h), (20, 16, 26))
draw = ImageDraw.Draw(sheet)

for idx, f_path in enumerate(files):
    c = idx % cols
    r = idx // cols

    x = c * cell_w
    y = r * cell_h

    # Load thumb
    img = Image.open(f_path).resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    sheet.paste(img, (x, y + header_h))

    # Header label
    fname = os.path.basename(f_path).replace(".jpg", "")
    parts = fname.split("_")
    f_str = parts[1] if len(parts) > 1 else ""
    s_str = parts[2] if len(parts) > 2 else ""
    label = f"Frame {f_str.replace('f', '')} ({s_str.replace('sec', '')}s)"

    draw.rectangle([x, y, x + cell_w, y + header_h], fill=(32, 24, 42))
    draw.text((x + 12, y + 10), label, fill=(255, 240, 200))

sheet.save(OUT_PATH, quality=92)
print(f"Saved contact sheet ({sheet_w}x{sheet_h}): {OUT_PATH}")
