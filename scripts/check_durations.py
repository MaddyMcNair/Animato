import json

with open("voice/alexander/words.json", "r") as f:
    d = json.load(f)

for line in d["lines"]:
    print(f"Line {line['line']:02d}: dur={line['dur']:.2f}s, pause={line['pause']:.2f}s | {line['text'][:40]}")

print("Total dur:", d["total_duration"])
