import os

path = os.path.join(".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "07_bobross", "stage.ts")
with open(path, "r", encoding="utf-8") as f:
    text = f.read()

# 1. Enlistment (Scene 7): bob_soldier
text = text.replace(
    "case 'enlisted_airforce':\n      P.push({\n        who: 'bob_young',",
    "case 'enlisted_airforce':\n      P.push({\n        who: 'bob_soldier',"
)

# 2. Retirement (Scene 22): bob_soldier
text = text.replace(
    "case 'retired_1981':\n      P.push({\n        who: 'bob_young',",
    "case 'retired_1981':\n      P.push({\n        who: 'bob_soldier',"
)

# 3. Alaska scenes (Scenes 13-21): bob_alaska
alaska_scenes = [
    'postings_alaska', 'cold_quiet', 'little_freetime',
    'spare_hours', 'mountains_pines', 'buying_them', 'earned_more', 'never_shout'
]
for sc in alaska_scenes:
    target = f"case '{sc}':\n      P.push({{\n        who: 'bob_young',"
    replacement = f"case '{sc}':\n      P.push({{\n        who: 'bob_alaska',"
    text = text.replace(target, replacement)

# In william_alexander (Scene 15):
text = text.replace(
    "who: 'bob_young',\n        p: [0.48, 0.0, 7.35],",
    "who: 'bob_alaska',\n        p: [0.48, 0.0, 7.35],"
)

with open(path, "w", encoding="utf-8") as f:
    f.write(text)

print("Updated stage characters with wardrobe progression successfully.")
