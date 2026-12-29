import os

path = os.path.join(".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "07_bobross", "takes.ts")
with open(path, "r", encoding="utf-8") as f:
    text = f.read()

# Replace subjects matching the new characters in stage.ts:
text = text.replace("'bob_young'", "'TEMP_BOB'")

# In Scene 6 (born_florida): keep bob_young
text = text.replace(
    "name: 'born_florida',\n    why: 'establish 1942 carpenter workshop, push in on young apprentice',\n    keys: [\n      K(R.born_florida, ['TEMP_BOB', 'man'], 'MS', -14, 6, 45, {push: 1.08, ease: 'io'}),\n      K(T('born_florida', 'carpenter.'), 'TEMP_BOB', 'MCU', -6, 4, 38, {",
    "name: 'born_florida',\n    why: 'establish 1942 carpenter workshop, push in on young apprentice',\n    keys: [\n      K(R.born_florida, ['bob_young', 'man'], 'MS', -14, 6, 45, {push: 1.08, ease: 'io'}),\n      K(T('born_florida', 'carpenter.'), 'bob_young', 'MCU', -6, 4, 38, {"
)

# In Scene 7 (enlisted_airforce): bob_soldier
text = text.replace(
    "name: 'enlisted_airforce',\n    why: 'eighteen-year-old enlisting in USAF',\n    keys: [\n      K(R.enlisted_airforce, 'TEMP_BOB', 'MS', 10, 6, 44, {push: 1.08, ease: 'io'}),\n      K(T('enlisted_airforce', 'Force.'), 'TEMP_BOB', 'MCU', 4, 4, 38, {",
    "name: 'enlisted_airforce',\n    why: 'eighteen-year-old enlisting in USAF',\n    keys: [\n      K(R.enlisted_airforce, 'bob_soldier', 'MS', 10, 6, 44, {push: 1.08, ease: 'io'}),\n      K(T('enlisted_airforce', 'Force.'), 'bob_soldier', 'MCU', 4, 4, 38, {"
)

# In Scene 22 (retired_1981): bob_soldier
text = text.replace(
    "name: 'retired_1981',\n    why: '1981 military retirement, leaving old life',\n    keys: [\n      K(R.retired_1981, 'prop:retirement_podium', 'MS', 15, 6, 45, {push: 1.08}),\n      K(T('retired_1981', 'life.'), 'TEMP_BOB', 'MCU', 6, 4, 38, {",
    "name: 'retired_1981',\n    why: '1981 military retirement, leaving old life',\n    keys: [\n      K(R.retired_1981, ['prop:retirement_podium', 'bob_soldier'], 'MS', 15, 6, 45, {push: 1.05}),\n      K(T('retired_1981', 'life.'), 'bob_soldier', 'MCU', 6, 4, 38, {"
)

# All other TEMP_BOB in Scenes 13-21 are bob_alaska:
text = text.replace("'TEMP_BOB'", "'bob_alaska'")

# Scene 34 (happy_clouds): frame bob_iconic together with the happy clouds landscape
text = text.replace(
    "name: 'happy_clouds',\n    why: 'sweeping cinematic pan across the full Bob Ross Alaskan world and clouds',\n    keys: [\n      K(R.happy_clouds, 'prop:happy_clouds_pan', 'FS', -15, 12, 50, {push: 1.05}),\n      K(T('happy_clouds', 'rerun'), 'prop:happy_clouds_pan', 'MS', -6, 9, 45, {\n        move: 'arc',\n        lead: 0.45,\n        dur: 0.9,\n        push: 1.1,\n      }),\n      K(T('happy_clouds', 'happy'), 'prop:happy_clouds_pan', 'MCU', 4, 7, 40, {\n        move: 'pullpush',\n        lead: 0.45,\n        dur: 0.9,\n        push: 1.18,\n      }),\n    ],",
    "name: 'happy_clouds',\n    why: 'sweeping cinematic pan across the full Bob Ross Alaskan world and clouds',\n    keys: [\n      K(R.happy_clouds, ['bob_iconic', 'prop:happy_clouds_pan'], 'FS', -12, 10, 48, {push: 1.04}),\n      K(T('happy_clouds', 'rerun'), ['bob_iconic', 'prop:happy_clouds_pan'], 'MS', -6, 8, 44, {\n        move: 'arc',\n        lead: 0.45,\n        dur: 0.9,\n        push: 1.06,\n      }),\n      K(T('happy_clouds', 'happy'), 'bob_iconic', 'MCU', 2, 6, 40, {\n        move: 'pullpush',\n        lead: 0.45,\n        dur: 0.9,\n        push: 1.12,\n      }),\n    ],"
)

with open(path, "w", encoding="utf-8") as f:
    f.write(text)

print("Updated takes subjects successfully.")
