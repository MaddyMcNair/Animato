import os

path = os.path.join(".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "07_bobross", "takes.ts")
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

props = [
    'empty_chair', 'barracks_drill', 'alarm_beacon', 'bunk_bed', 'carpenter_bench',
    'command_desk', 'calendar_wall', 'alaska_vista', 'alexander_easel', 'quarters_easel',
    'mountain_canvas', 'art_market_table', 'retirement_podium', 'teaching_easels',
    'barbershop_mirror', 'tv_camera_focal', 'studio_easel_focal', 'crt_monitor',
    'viewer_lounge', 'memorial_plaque', 'happy_clouds_pan'
]

total = 0
for p in props:
    target = f"'{p}'"
    replacement = f"'prop:{p}'"
    count = content.count(target)
    if count > 0:
        content = content.replace(target, replacement)
        total += count
        print(f"Replaced {target} -> {replacement}: {count} times")

with open(path, "w", encoding="utf-8") as f:
    f.write(content)

print(f"Done! Replaced {total} prop targets.")
