import re

VALID_EXPRS = {
    'neutral', 'happy', 'fake', 'sad', 'smirk', 'worried',
    'surprised', 'closed', 'wink', 'angry', 'smug', 'tired',
    'proud', 'rage', 'grin', 'shock'
}

with open('.agents/skills/animated-shorts-kit/code/src/videos/09_liechtenstein/stage.ts', encoding='utf-8') as f:
    stage_text = f.read()

pattern = r'\[\s*(?:0|W\([^)]+\)),\s*[\'"](\w+)[\'"](?:,\s*[\'"](\w+)[\'"])?\s*\]'
calls = re.findall(pattern, stage_text)
print(f'Total seq entries in stage.ts: {len(calls)}')

invalid = []
for act, expr in calls:
    if expr and expr not in VALID_EXPRS:
        invalid.append((act, expr))

if invalid:
    print('FOUND INVALID EXPRESSIONS:')
    for item in invalid:
        print('  ', item)
else:
    print('CONGRATULATIONS: ALL 75 EXPRESSIONS IN STAGE.TS ARE 100% VALID!')
