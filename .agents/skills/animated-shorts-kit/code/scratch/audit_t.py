import re
import json

with open(r'.agents\skills\animated-shorts-kit\code\src\videos\09_liechtenstein\takes.ts', 'r', encoding='utf-8') as f:
    text = f.read()

calls = re.findall(r"T\(\s*['\"]([^'\"]+)['\"]\s*,\s*['\"]([^'\"]+)['\"]\s*\)", text)
print(f"Total T() calls in takes.ts: {len(calls)}")

with open(r'.agents\skills\animated-shorts-kit\code\src\videos\09_liechtenstein\timeline.ts', 'r', encoding='utf-8') as f:
    t_text = f.read()

m_words = re.search(r"export const WORDS: \[string, number, number\]\[\] = (\[.*?\]);", t_text, re.DOTALL)
words_list = json.loads(m_words.group(1))

m_real = re.search(r"export const SHOT_REAL: Record<string, number> = (\{.*?\});", t_text, re.DOTALL)
shot_real_lines = m_real.group(1).splitlines()
shot_real = {}
for line in shot_real_lines:
    m = re.search(r"(\w+):\s*([0-9.]+)", line)
    if m:
        shot_real[m.group(1)] = float(m.group(2))

def norm(s):
    return re.sub(r'[^a-zA-Z0-9]', '', s).lower()

missing = []
for shot, w_str in calls:
    st = shot_real.get(shot)
    if st is None:
        missing.append((shot, w_str, 'Shot not found'))
        continue
    found = False
    for item in words_list:
        if item[1] >= st - 0.05 and norm(item[0]) == norm(w_str):
            found = True
            break
    if not found:
        missing.append((shot, w_str, 'Word not found'))

print(f"Missing T calls: {len(missing)}")
for m in missing:
    print(m)
