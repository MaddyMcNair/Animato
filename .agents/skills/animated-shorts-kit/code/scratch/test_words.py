import json
import re

with open('voice/eiffel/words.json', 'r', encoding='utf-8') as f:
    words = json.load(f)

norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())

test_words = {
    'hook': ['convinced', 'suitcase', 'buy'],
    'rust': ['expensive', 'maintain', 'down'],
    'hotel': ['lustig', 'secret', 'invited'],
    'demolish': ['demolish', 'secrecy', 'iron'],
    'poisson': ['desperately', 'offered', 'rights'],
    'bribe_ask': ['rat', 'salary', 'hinting', 'bribe'],
    'bribe_pay': ['convinced', 'politician', 'paid', 'cash'],
    'escape': ['suitcase', 'boarded'],
    'laugh': ['laughed', 'right', 'mars'],
    'shame': ['terrified', 'idiot', 'police'],
    'return': ['realized', 'reported', 'returned'],
    'punchline': ['again', 'second', 'cash']
}

all_words = [norm(w['w']) for w in words]

missing = False
for shot, wlist in test_words.items():
    for w in wlist:
        if norm(w) not in all_words:
            print(f"MISSING: {shot} -> {w}")
            missing = True
if not missing:
    print("ALL WORDS MATCH PERFECTLY!")
