import os
from PIL import Image, ImageDraw, ImageFont

STILLS = [
    ('rainmaker_still_01_hook_drought.png', 'Scene 1: Bone Dry Drought (Parched Dirt, Dead Crops, Rancher)'),
    ('rainmaker_still_02_empty_reservoirs.png', 'Scene 2: Empty Reservoir (Cracked Lakebed, Dying Crops, City Council)'),
    ('rainmaker_still_03_enter_hatfield.png', 'Scene 3: Enter Hatfield (Sewing Machine Salesman with Vial)'),
    ('rainmaker_still_04_the_bargain.png', 'Scene 4: The Bargain (Pitching $10,000 Deal in City Hall)'),
    ('rainmaker_still_05_chemical_tower.png', 'Scene 5: 20-Foot Wooden Tower (Boiling Toxic Clouds in Mountains)'),
    ('rainmaker_still_06_gathering_storm.png', 'Scene 6: Pitch Black Sky (Skeptical Town Gaping at Thunderclouds)'),
    ('rainmaker_still_07_the_deluge.png', 'Scene 7: 29 Straight Days of Rain (Citizens Fleeing Downpour)'),
    ('rainmaker_still_08_dam_burst.png', 'Scene 8: Otay Dam Cracks (Roaring Wall of Water & Siren)'),
    ('rainmaker_still_09_flooded_city.png', 'Scene 9: Submerged Downtown (Rowing Wooden Boats Past Cars)'),
    ('rainmaker_still_10_payday_return.png', 'Scene 10: Hatfield Returns to City Hall (Collecting $10,000 Check)'),
    ('rainmaker_still_11_the_bill.png', 'Scene 11: The $3.5 Million Lawsuit (Mayor Handing Bill & Hatfield Flees)'),
]

brain_dir = os.path.abspath(r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40')
out_sheet_brain = os.path.join(brain_dir, 'rainmaker_contact_sheet.jpg')
out_sheet_local = os.path.abspath('out/rainmaker_contact_sheet.jpg')
os.makedirs(os.path.dirname(out_sheet_local), exist_ok=True)

cols = 4
rows = 3  # 11 stills fit nicely in 4x3
thumb_w = 360
thumb_h = 640
pad_x = 24
pad_y = 52
bg_color = (15, 20, 26)
header_h = 80

sheet_w = cols * thumb_w + (cols + 1) * pad_x
sheet_h = header_h + rows * (thumb_h + pad_y) + pad_y

sheet = Image.new('RGB', (sheet_w, sheet_h), bg_color)
draw = ImageDraw.Draw(sheet)

try:
    font_title = ImageFont.truetype('arial.ttf', 34)
    font_label = ImageFont.truetype('arial.ttf', 15)
except Exception:
    font_title = ImageFont.load_default()
    font_label = ImageFont.load_default()

title_text = "THE RAINMAKER WHO DROWNED SAN DIEGO (1916) - MASTER CONTACT SHEET (RICH SETS)"
draw.text((pad_x, 24), title_text, fill=(56, 189, 248), font=font_title)

for idx, (fname, label) in enumerate(STILLS):
    c = idx % cols
    r = idx // cols
    x = pad_x + c * (thumb_w + pad_x)
    y = header_h + pad_y + r * (thumb_h + pad_y)

    fpath = os.path.join(brain_dir, fname)
    if os.path.exists(fpath):
        img = Image.open(fpath)
        img = img.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        sheet.paste(img, (x, y))
        draw.rectangle([x, y, x + thumb_w, y + thumb_h], outline=(56, 189, 248), width=2)
    else:
        draw.rectangle([x, y, x + thumb_w, y + thumb_h], fill=(30, 40, 50), outline=(100, 50, 50))
        draw.text((x + 20, y + thumb_h // 2), f"Pending / Missing:\n{fname}", fill=(220, 100, 100), font=font_label)

    draw.text((x, y - 26), label, fill=(240, 240, 240), font=font_label)

sheet.save(out_sheet_brain, quality=92)
sheet.save(out_sheet_local, quality=92)
print(f"Saved contact sheet to {out_sheet_brain} and {out_sheet_local}")
