import re

with open(r'.agents/skills/animated-shorts-kit/code/src/videos/07_bobross/takes.ts', 'r', encoding='utf-8') as f:
    takes_text = f.read()

with open(r'.agents/skills/animated-shorts-kit/code/src/videos/07_bobross/stage.ts', 'r', encoding='utf-8') as f:
    stage_text = f.read()

props_part = takes_text.split('export const PROPS')[1].split('};')[0]
props = set(re.findall(r'(\w+):\s*\[\[', props_part))

# match each take block: name: '...', ... keys: [ ... ]
# split by "name: '"
take_splits = re.split(r"name:\s*'([^']+)'", takes_text)
# take_splits has [preamble, name1, body1, name2, body2, ...]
for i in range(1, len(take_splits), 2):
    name = take_splits[i]
    body = take_splits[i+1]
    
    stage_m = re.search(rf"case '{name}':(.*?)(?=case |default:)", stage_text, re.DOTALL)
    staged_whos = []
    if stage_m:
        staged_whos = re.findall(r"who:\s*'([^']+)'", stage_m.group(1))
    
    keys_m = re.search(r"keys:\s*\[(.*?)\]\s*,", body, re.DOTALL)
    if not keys_m:
        continue
    k_text = keys_m.group(1)
    
    # find each K(...)
    # We can match K(..., subjects, ...)
    # subjects is 2nd argument
    for line in k_text.split('\n'):
        line = line.strip()
        if not line.startswith('K('):
            continue
        # match 2nd arg
        parts = line.split(',')
        if len(parts) >= 2:
            # wait, if first arg is T('...', '...') it contains a comma!
            # let's parse more carefully
            pass
    
    # regex for K(
    k_matches = re.finditer(r"K\s*\((?:[^,\(\)]|\([^\)]*\))+,\s*(\[[^\]]+\]|'[^']+'|\"[^\"]+\")", k_text)
    for idx, km in enumerate(k_matches):
        raw_sub = km.group(1).strip()
        subs = []
        if raw_sub.startswith('['):
            subs = [s.strip().strip('\'"') for s in raw_sub[1:-1].split(',')]
        else:
            subs = [raw_sub.strip('\'"')]
        
        for s in subs:
            if s.startswith('prop:'):
                prop_name = s[5:]
                if prop_name not in props:
                    print(f"ERROR: Take {name}[{idx}] references unknown prop {prop_name}")
            else:
                if s not in staged_whos:
                    print(f"MISMATCH: Take {name}[{idx}] references '{s}', but staged whos are: {staged_whos}")
