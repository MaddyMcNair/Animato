import os
from PIL import Image, ImageDraw, ImageFont

STILLS = [
    ('liechtenstein_still_01_hook.png', 'Scene 1: Alpine Pass Marching Column (Universal Army)'),
    ('liechtenstein_still_02_mobilization.png', 'Scene 2: Vaduz Throne Room (Angry Prince Johann)'),
    ('liechtenstein_still_03_inspection.png', 'Scene 3: Castle Courtyard Platoon Inspection'),
    ('liechtenstein_still_04_mountain_pass.png', 'Scene 4: High Alps Pass (Marching into Forest)'),
    ('liechtenstein_still_05_no_italians.png', 'Scene 5: Comical Search (Peeking Behind Rocks)'),
    ('liechtenstein_still_06_no_shots.png', 'Scene 6: Peaceful Pasture (Daisy in Musket Barrel)'),
    ('liechtenstein_still_07_camping_trip.png', 'Scene 7: Huge Sunset Campsite Pan-Out (6 Tents)'),
    ('liechtenstein_still_08_beer_cards.png', 'Scene 8: Outdoor Campfire Feast (Grilling Sausages)'),
    ('liechtenstein_still_09_austrian_officer.png', 'Scene 9: Austrian Liaison Investigating Outside'),
    ('liechtenstein_still_10_pack_up.png', 'Scene 10: Packing Up Camp (Crates & Bedrolls)'),
    ('liechtenstein_still_11_tag_along.png', 'Scene 11: Mountain Crossroads (Tag-Along Invitation)'),
    ('liechtenstein_still_12_triumphant_return.png', 'Scene 12: Capital Victory Parade (81 Men Return)'),
    ('liechtenstein_still_13_casualty_math.png', 'Scene 13: Strategy War Room (Arched Window & Maps)'),
    ('liechtenstein_still_14_abolished_army.png', 'Scene 14: Alpine Sun Terrace (Surprised Prince & Franz)'),
]

brain_dir = os.path.abspath(r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40')
out_sheet_brain = os.path.join(brain_dir, 'liechtenstein_contact_sheet.jpg')
out_sheet_local = os.path.abspath('out/liechtenstein_contact_sheet.jpg')
os.makedirs(os.path.dirname(out_sheet_local), exist_ok=True)

cols = 4
rows = 4  # 14 stills fit comfortably in 4x4
thumb_w = 360
thumb_h = 640
pad_x = 20
pad_y = 50
bg_color = (18, 16, 22)
header_h = 80

sheet_w = cols * thumb_w + (cols + 1) * pad_x
sheet_h = header_h + rows * (thumb_h + pad_y) + pad_y

sheet = Image.new('RGB', (sheet_w, sheet_h), bg_color)
draw = ImageDraw.Draw(sheet)

try:
    font_title = ImageFont.truetype('arial.ttf', 36)
    font_label = ImageFont.truetype('arial.ttf', 16)
except Exception:
    font_title = ImageFont.load_default()
    font_label = ImageFont.load_default()

title_text = "LIECHTENSTEIN 1866: THE ARMY OF EIGHTY-ONE - VISUAL CONTACT SHEET"
draw.text((pad_x, 24), title_text, fill=(250, 204, 21), font=font_title)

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
        draw.rectangle([x, y, x + thumb_w, y + thumb_h], outline=(200, 160, 40), width=2)
    else:
        draw.rectangle([x, y, x + thumb_w, y + thumb_h], fill=(40, 30, 40), outline=(100, 50, 50))
        draw.text((x + 20, y + thumb_h // 2), f"Missing:\n{fname}", fill=(200, 100, 100), font=font_label)

    draw.text((x, y - 26), label, fill=(240, 240, 240), font=font_label)

sheet.save(out_sheet_brain, quality=92)
sheet.save(out_sheet_local, quality=92)
print(f"Contact sheet saved to:\n  {out_sheet_brain}\n  {out_sheet_local}")
