import os
import sys
import json
import re
import wave
import asyncio
import numpy as np
import edge_tts
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_NAME = "en-US-GuyNeural"
OUT_DIR = os.path.join(ROOT, "voice", "gravity")
LINES_DIR = os.path.join(OUT_DIR, "lines_emotional")
os.makedirs(LINES_DIR, exist_ok=True)

# 33 Lines with full emotional modulation (rate & pitch variation matching the Bat Bomb style)
LINES = [
    (1, "You could cross the entire planet in thirty-eight minutes, without an engine.", 0.45, "+22%", "+1Hz"),
    (2, "Imagine you dig a hole straight through the center of the Earth.", 0.45, "+20%", "+0Hz"),
    (3, "Twelve thousand kilometers.", 0.45, "+18%", "-1Hz"),
    (4, "Let's ignore the molten rock, and pretend you pumped out all the air.", 0.45, "+24%", "+2Hz"),
    (5, "We're being nice.", 0.50, "+16%", "-2Hz"),
    (6, "Now you jump in.", 0.45, "+24%", "+2Hz"),
    (7, "At first, you just fall.", 0.45, "+18%", "-1Hz"),
    (8, "And every second, you go faster.", 0.45, "+24%", "+2Hz"),
    (9, "About twenty minutes in, you're doing twenty-eight thousand kilometers per hour.", 0.45, "+22%", "+1Hz"),
    (10, "That's twenty-three times the speed of sound.", 0.45, "+25%", "+3Hz"),
    (11, "And you're not even in a rocket.", 0.45, "+22%", "+0Hz"),
    (12, "Then you pass the center, and the Earth's gravity starts pulling you back.", 0.45, "+20%", "-1Hz"),
    (13, "You slow down.", 0.40, "+16%", "-2Hz"),
    (14, "And down.", 0.45, "+14%", "-3Hz"),
    (15, "And right when you reach the other side, you stop.", 0.45, "+20%", "+1Hz"),
    (16, "Perfect. Zero speed.", 0.45, "+16%", "-1Hz"),
    (17, "You hover there for one second, and then you start falling back in.", 0.45, "+22%", "+2Hz"),
    (18, "So grab the edge.", 0.35, "+28%", "+3Hz"),
    (19, "Fast.", 0.45, "+30%", "+4Hz"),
    (20, "Unless you want to do the whole thing again.", 0.35, "+22%", "+1Hz"),
    (21, "Forever.", 0.50, "+15%", "-3Hz"),
    (22, "And if you dug this from India, you'd pop out in the middle of the Pacific Ocean.", 0.45, "+22%", "+1Hz"),
    (23, "Enjoy your swim.", 0.50, "+20%", "+2Hz"),
    (24, "Now here's the weird part.", 0.45, "+22%", "+2Hz"),
    (25, "You'd think a shorter tunnel would be faster.", 0.45, "+22%", "+1Hz"),
    (26, "It's not.", 0.45, "+24%", "-2Hz"),
    (27, "A tunnel to the next town takes about forty minutes too.", 0.45, "+20%", "+1Hz"),
    (28, "You see, a short tunnel is almost flat, so gravity barely pulls you along it.", 0.45, "+20%", "+0Hz"),
    (29, "A long tunnel is steep, so gravity pulls hard.", 0.45, "+22%", "+1Hz"),
    (30, "The gentle pull and the short distance cancel out.", 0.45, "+22%", "+0Hz"),
    (31, "Same time, every time.", 0.50, "+18%", "-1Hz"),
    (32, "So next time you're stuck in traffic for two hours, remember.", 0.45, "+22%", "+1Hz"),
    (33, "The other side of the planet is only forty minutes away.", 0.60, "+20%", "+2Hz"),
]

async def gen_line(idx, text, pause, rate, pitch):
    mp3_path = os.path.join(LINES_DIR, f"line_{idx:02d}.mp3")
    json_path = os.path.join(LINES_DIR, f"line_{idx:02d}.json")
    
    communicate = edge_tts.Communicate(text, VOICE_NAME, rate=rate, pitch=pitch)
    words_data = []
    
    with open(mp3_path, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words_data.append({
                    "word": chunk["text"],
                    "start": round(chunk["offset"] / 1e7, 3),
                    "end": round((chunk["offset"] + chunk["duration"]) / 1e7, 3)
                })
                
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(words_data, f, indent=2)
        
    print(f"Generated line {idx:02d} ({rate}, {pitch}): {len(words_data)} words, pause={pause}s")

async def main():
    print(f"Generating {len(LINES)} lines with emotional {VOICE_NAME}...")
    for idx, text, pause, rate, pitch in LINES:
        await gen_line(idx, text, pause, rate, pitch)
    print("All individual lines generated.")

if __name__ == "__main__":
    asyncio.run(main())
