import os
import re

valid_exprs = {
    'neutral', 'happy', 'fake', 'sad', 'smirk', 'worried',
    'surprised', 'closed', 'wink', 'angry', 'smug', 'tired',
    'proud', 'rage', 'grin', 'shock'
}

path = 'src/videos/08_gravity/stage.ts' if os.path.exists('src/videos/08_gravity/stage.ts') else '.agents/skills/animated-shorts-kit/code/src/videos/08_gravity/stage.ts'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

replacements = {
    "'surprise'": "'surprised'",
    "'scared'": "'worried'",
    "'openEye'": "'surprised'",
    "'think'": "'neutral'",
    "'talk'": "'neutral'",
    "'smile'": "'happy'",
}

for old_e, new_e in replacements.items():
    text = text.replace(f", {old_e}]", f", {new_e}]")
    text = text.replace(f"expr: {old_e}", f"expr: {new_e}")

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

# verify all are valid
matches = re.findall(r'\[[^,\]]+,\s*\'[^\']+\',\s*\'([^\']+)\'\]', text)
invalid = [m for m in matches if m not in valid_exprs]
print('Remaining invalid expressions:', invalid)
