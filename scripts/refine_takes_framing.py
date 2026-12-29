import os

path = os.path.join(".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "07_bobross", "takes.ts")
with open(path, "r", encoding="utf-8") as f:
    text = f.read()

# 1. story_man: include sergeant as co-subject or adjust sergeant position
text = text.replace(
    "K(R.story_man, 'prop:empty_chair', 'MS', 8, 12, 44, {push: 1.06, ease: 'io'}),",
    "K(R.story_man, ['prop:empty_chair', 'sergeant'], 'MS', 8, 12, 44, {push: 1.06, ease: 'io'}),"
)

# 2. loud_firm: include youngman in sub
text = text.replace(
    "K(R.loud_firm, 'sergeant', 'MS', -12, 6, 44, {push: 1.08, ease: 'io'}),",
    "K(R.loud_firm, ['sergeant', 'youngman'], 'MS', -12, 6, 44, {push: 1.08, ease: 'io'}),"
)

# 3. born_florida: include man (father) in sub
text = text.replace(
    "K(R.born_florida, 'bob_young', 'MS', -14, 6, 45, {push: 1.08, ease: 'io'}),",
    "K(R.born_florida, ['bob_young', 'man'], 'MS', -14, 6, 45, {push: 1.08, ease: 'io'}),"
)

# 4. two_decades: include sergeant with calendar_wall
text = text.replace(
    "K(R.two_decades, 'prop:calendar_wall', 'MS', 15, 6, 45, {push: 1.08}),",
    "K(R.two_decades, ['prop:calendar_wall', 'sergeant'], 'MS', 15, 6, 45, {push: 1.08}),"
)

# 5. began_teaching: include student
text = text.replace(
    "K(T('began_teaching', 'teaching.'), 'bob_iconic', 'MCU', -8, 4, 40, {",
    "K(T('began_teaching', 'teaching.'), ['bob_iconic', 'student'], 'MCU', -8, 4, 40, {"
)

# 6. authority_gone: include student
text = text.replace(
    "K(R.authority_gone, 'bob_iconic', 'MCU', 12, 5, 40, {push: 1.08}),",
    "K(R.authority_gone, ['bob_iconic', 'student'], 'MCU', 12, 5, 40, {push: 1.08}),"
)

# 7. patience_voice: include student
text = text.replace(
    "K(R.patience_voice, 'bob_iconic', 'MCU', 10, 5, 40, {push: 1.08}),",
    "K(R.patience_voice, ['bob_iconic', 'student'], 'MCU', 10, 5, 40, {push: 1.08}),"
)
text = text.replace(
    "K(T('patience_voice', 'voice,'), 'bob_iconic', 'CU', 4, 3, 36, {",
    "K(T('patience_voice', 'voice,'), ['bob_iconic', 'student'], 'CU', 4, 3, 36, {"
)

# 8. decade_run: include bob_iconic in first key
text = text.replace(
    "K(R.decade_run, 'prop:crt_monitor', 'MS', -18, 8, 46, {push: 1.08}),",
    "K(R.decade_run, ['prop:crt_monitor', 'bob_iconic'], 'MS', -18, 8, 46, {push: 1.08}),"
)

with open(path, "w", encoding="utf-8") as f:
    f.write(text)

print("Updated takes framing co-subjects successfully.")
