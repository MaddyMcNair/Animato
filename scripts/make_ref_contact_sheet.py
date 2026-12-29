import os
import glob
from PIL import Image, ImageDraw, ImageFont

REF_DIR = 'ref'
png_files = sorted(glob.glob(os.path.join(REF_DIR, '*.png')))
# Filter out 001.png if it's black
valid_files = [f for f in png_files if os.path.getsize(f) > 50000]

# Pick 16 evenly spaced frames
indices = [int(i * (len(valid_files) - 1) / 15) for i in range(16)]
selected = [valid_files[i] for i in indices]

cols = 4
rows = 4
thumb_w = 360
thumb_h = 640
pad_x = 20
pad_y = 40
header_h = 60

sheet_w = cols * thumb_w + (cols + 1) * pad_x
sheet_h = header_h + rows * (thumb_h + pad_y) + pad_y

sheet = Image.new('RGB', (sheet_w, sheet_h), (20, 20, 24))
draw = ImageDraw.Draw(sheet)

try:
    font_title = ImageFont.truetype('arial.ttf', 30)
    font_label = ImageFont.truetype('arial.ttf', 16)
except Exception:
    font_title = ImageFont.load_default()
    font_label = ImageFont.load_default()

draw.text((pad_x, 18), "REFERENCE FRAMES FROM /ref (ANALYSIS SAMPLE)", fill=(240, 200, 60), font=font_title)

for idx, fpath in enumerate(selected):
    c = idx % cols
    r = idx // cols
    x = pad_x + c * (thumb_w + pad_x)
    y = header_h + pad_y + r * (thumb_h + pad_y)
    
    fname = os.path.basename(fpath)
    img = Image.open(fpath)
    img = img.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    sheet.paste(img, (x, y))
    draw.rectangle([x, y, x + thumb_w, y + thumb_h], outline=(100, 100, 120), width=2)
    draw.text((x, y - 22), fname, fill=(220, 220, 220), font=font_label)

out_path = r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40\ref_contact_sheet.jpg'
sheet.save(out_path, quality=90)
print(f"Saved ref contact sheet to {out_path}")
