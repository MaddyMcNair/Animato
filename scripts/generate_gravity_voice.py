import os
import sys
import json
import re
import wave
import asyncio
import numpy as np
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_NAME = "en-US-ChristopherNeural"
OUT_DIR = os.path.join(ROOT, "voice", "gravity")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

# 33 Lines matching "One Sentence = One Distinct Scene"
# Moderate pacing (+18%), 0.5s pause between sentences (Universal Rule 10)
LINES = [
    (1, "You could cross the entire planet in thirty-eight minutes, without an engine.", 0.50, "+18%"),
    (2, "Imagine you dig a hole straight through the center of the Earth.", 0.50, "+18%"),
    (3, "Twelve thousand kilometers.", 0.50, "+18%"),
    (4, "Let's ignore the molten rock, and pretend you pumped out all the air.", 0.50, "+18%"),
    (5, "We're being nice.", 0.50, "+18%"),
    (6, "Now you jump in.", 0.50, "+18%"),
    (7, "At first, you just fall.", 0.50, "+18%"),
    (8, "And every second, you go faster.", 0.50, "+18%"),
    (9, "About twenty minutes in, you're doing twenty-eight thousand kilometers per hour.", 0.50, "+18%"),
    (10, "That's twenty-three times the speed of sound.", 0.50, "+18%"),
    (11, "And you're not even in a rocket.", 0.50, "+18%"),
    (12, "Then you pass the center, and the Earth's gravity starts pulling you back.", 0.50, "+18%"),
    (13, "You slow down.", 0.50, "+18%"),
    (14, "And down.", 0.50, "+18%"),
    (15, "And right when you reach the other side, you stop.", 0.50, "+18%"),
    (16, "Perfectlyn. Zero speed.", 0.50, "+18%"),
    (17, "You hover there for one second, and then you start falling back in.", 0.50, "+18%"),
    (18, "So grab the edge.", 0.40, "+18%"),
    (19, "Fast.", 0.50, "+18%"),
    (20, "Unless you want to do the whole thing again.", 0.40, "+18%"),
    (21, "Forever.", 0.50, "+18%"),
    (22, "And if you dug this from India, you'd pop out in the middle of the Pacific Ocean.", 0.50, "+18%"),
    (23, "Enjoy your swim.", 0.55, "+18%"),
    (24, "Now here's the weird part.", 0.50, "+18%"),
    (25, "You'd think a shorter tunnel would be faster.", 0.50, "+18%"),
    (26, "It's not.", 0.50, "+18%"),
    (27, "A tunnel to the next town takes about forty minutes too.", 0.50, "+18%"),
    (28, "You see, a short tunnel is almost flat, so gravity barely pulls you along it.", 0.50, "+18%"),
    (29, "A long tunnel is steep, so gravity pulls hard.", 0.50, "+18%"),
    (30, "The gentle pull and the short distance cancel out.", 0.50, "+18%"),
    (31, "Same time, every time.", 0.50, "+18%"),
    (32, "So next time you're stuck in traffic for two hours, remember.", 0.50, "+18%"),
    (33, "The other side of the planet is only forty minutes away.", 0.60, "+18%"),
]

async def gen_line(idx, text, pause, rate):
    mp3_path = os.path.join(LINES_DIR, f"line_{idx:02d}.mp3")
    json_path = os.path.join(LINES_DIR, f"line_{idx:02d}.json")
    
    communicate = edge_tts.Communicate(text, VOICE_NAME, rate=rate)
    submaker = edge_tts.SubMaker()
    
    with open(mp3_path, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                submaker.feed(chunk)
                
    # Save word timings
    words_data = []
    for sub in submaker.cues:
        words_data.append({
            "word": sub.text,
            "start": sub.start.total_seconds(),
            "end": sub.end.total_seconds()
        })
        
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(words_data, f, indent=2)
        
    print(f"Generated line {idx:02d}: {len(words_data)} words, pause={pause}s")

async def main():
    print(f"Generating {len(LINES)} lines with {VOICE_NAME}...")
    for idx, text, pause, rate in LINES:
        await gen_line(idx, text, pause, rate)
    print("All individual lines generated.")

if __name__ == "__main__":
    asyncio.run(main())
