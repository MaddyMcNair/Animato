import json
import re

with open('.agents/skills/animated-shorts-kit/code/src/videos/03_eiffel/timeline.ts', 'r', encoding='utf-8') as f:
    text = f.read()

# Extract WORDS_REAL and SHOT_REAL
# Let's run a TS script via tsx in the project
