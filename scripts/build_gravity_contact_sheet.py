import os
from PIL import Image, ImageDraw, ImageFont

STILLS = [
    ('gravity_still_01_cross_planet.png', 'Scene 1: 38-Minute Launch Deck'),
    ('gravity_still_02_dig_hole.png', 'Scene 2: Planetary Drill Excavation'),
    ('gravity_still_03_twelve_thousand.png', 'Scene 3: 12,742 KM Sliced Plinth'),
    ('gravity_still_05_being_nice.png', 'Scene 5: Comedic Wink & Console Switch'),
    ('gravity_still_06_jump_in.png', 'Scene 6: Leap into Vacuum Shaft'),
    ('gravity_still_07_just_fall.png', 'Scene 7: High-Speed Conduit Pipe Transit'),
    ('gravity_still_08_go_faster.png', 'Scene 8: Whole 3D Earth Cutaway Transit'),
    ('gravity_still_09_twenty_minutes.png', 'Scene 9: 28,000 KM/H Speedometer Ring'),
    ('gravity_still_10_mach_23.png', 'Scene 10: Mach 23 Sonic Cone Shockwave'),
    ('gravity_still_12_pass_center.png', 'Scene 12: Crystal Core & Zero-G Flip'),
    ('gravity_still_13_slow_down.png', 'Scene 13: Whole Earth Braking Telemetry'),
    ('gravity_still_16_zero_speed.png', 'Scene 16: Zero-Speed Surface Hover'),
    ('gravity_still_19_fast.png', 'Scene 19: Grab Rim Ladder Fast'),
    ('gravity_still_22_pacific_ocean.png', 'Scene 22: Pacific Ocean Emergence'),
    ('gravity_still_25_shorter_tunnel.png', 'Scene 25: Physics Chord Chalkboard'),
    ('gravity_still_32_traffic_jam.png', 'Scene 32: Sunset Highway Traffic Gridlock'),
]

brain_dir = os.path.abspath(r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40')
out_sheet_brain = os.path.join(brain_dir, 'gravity_contact_sheet.jpg')
out_sheet_local = os.path.abspath('out/gravity_contact_sheet.jpg')
os.makedirs(os.path.dirname(out_sheet_local), exist_ok=True)

cols = 4
rows = 4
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

title_text = "38 MINUTES (~60s) - WHOLE EARTH TRANSIT & EMOTIONAL RE-AUDIT"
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
        draw.rectangle([x, y, x + thumb_w, y + thumb_h], outline=(234, 179, 8), width=2)
    else:
        draw.rectangle([x, y, x + thumb_w, y + thumb_h], fill=(40, 40, 50), outline=(220, 38, 38), width=2)
        draw.text((x + 10, y + thumb_h // 2), f"Missing: {fname}", fill=(255, 255, 255), font=font_label)

    draw.text((x, y + thumb_h + 8), label, fill=(244, 234, 214), font=font_label)

sheet.save(out_sheet_brain, quality=92)
sheet.save(out_sheet_local, quality=92)
print(f'Contact sheet saved to:\n  {out_sheet_brain}\n  {out_sheet_local}')
