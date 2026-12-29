import os
import json
import re
import numpy as np
import scipy.io.wavfile as wavfile
import shutil

ROOT = os.path.abspath(r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato")
CODE_DIR = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code")
VIDEO_DIR = os.path.join(CODE_DIR, "src", "videos", "09_liechtenstein")
PUB_DIR = os.path.join(CODE_DIR, "public", "liechtenstein")
os.makedirs(VIDEO_DIR, exist_ok=True)
os.makedirs(PUB_DIR, exist_ok=True)

RAW_JSON = os.path.join(PUB_DIR, "whisper_raw.json")
SRC_WAV = os.path.join(PUB_DIR, "gemini_voice.wav")
OUT_WAV = os.path.join(PUB_DIR, "voice.wav")
WORDS_JSON = os.path.join(PUB_DIR, "words.json")
TIMELINE_TS = os.path.join(VIDEO_DIR, "timeline.ts")

# 14 distinct scenes
SCENES = [
    ("hook_friend", "He marched eighty soldiers into a war, suffered zero casualties, and came back with eighty-one because they made a friend."),
    ("mobilization", "In eighteen sixty-six, the tiny country of Liechtenstein was ordered to send an army to war."),
    ("inspection", "So the prince gathered their entire national defense force. Literally eighty guys in green coats."),
    ("mountain_pass", "They marched up into the high Alps, ordered to guard a mountain pass against the Italian army."),
    ("no_italians", "There was just one small problem. The Italians never showed up."),
    ("no_shots", "Not a single shot was fired. Not a single enemy was ever spotted."),
    ("camping_trip", "So instead of fighting, they turned the war into a six-week camping trip."),
    ("beer_cards", "Every afternoon, they roasted sausages, played cards in the grass, and drank cold beer in the mountain sun."),
    ("austrian_officer", "An Austrian liaison officer sent to watch them thought they were the greatest squad on planet Earth."),
    ("pack_up", "When the war finally ended, the squad packed up their camp to march home."),
    ("tag_along", "The Austrian officer asked if he could tag along. They said, sure, why not?"),
    ("triumphant_return", "So eighty men marched out, and eighty-one men marched back into the capital."),
    ("casualty_math", "That's an official casualty rate of negative one point two percent."),
    ("abolished_army", "And right after, Liechtenstein abolished its army forever, because you can't improve on perfection.")
]

with open(RAW_JSON, "r", encoding="utf-8") as f:
    wdata = json.load(f)

# Extract all raw whisper words
all_whisper_words = []
for seg in wdata["segments"]:
    if "words" in seg:
        for wobj in seg["words"]:
            clean_w = wobj["word"].strip()
            if clean_w:
                all_whisper_words.append({
                    "word": clean_w,
                    "start": wobj["start"],
                    "end": wobj["end"]
                })

print(f"Total Whisper words extracted: {len(all_whisper_words)}")

# Read audio data
sr, audio_samples = wavfile.read(SRC_WAV)

# Now we slice the 14 sentences with 0.45s clean pauses between them
# Let's find boundary words for each scene
assembled_audio = []
master_words = []
current_time = 0.0

shot_start = {}
shot_real = {}

# Sentence boundaries based on Whisper segment timing
# Let's map each of the 14 sentences to start and end times in SRC_WAV
# We can find the sentence times from the segments:
# Segments:
# 1-2: hook_friend (0.00s -> 7.06s)
# 3: mobilization (8.22s -> 13.50s)
# 4: inspection (13.50s -> 18.50s)
# 5-6: mountain_pass (19.22s -> 23.20s)
# 7-8: no_italians (23.84s -> 26.92s)
# 9: no_shots (27.42s -> 32.20s)
# 10: camping_trip (32.20s -> 34.62s)
# 11-12: beer_cards (35.12s -> 40.58s)
# 13-14: austrian_officer (41.72s -> 46.08s)
# 15: pack_up (46.86s -> 50.14s)
# 16: tag_along (50.86s -> 54.56s)
# 17: triumphant_return (55.56s -> 59.46s)
# 18: casualty_math (60.74s -> 63.76s)
# 19-20: abolished_army (63.76s -> 69.10s)

SPAN_ESTIMATES = [
    ("hook_friend", 0.00, 7.15),
    ("mobilization", 8.20, 13.40),
    ("inspection", 13.45, 18.55),
    ("mountain_pass", 19.20, 23.30),
    ("no_italians", 23.80, 27.00),
    ("no_shots", 27.40, 32.15),
    ("camping_trip", 32.20, 34.70),
    ("beer_cards", 35.10, 40.65),
    ("austrian_officer", 41.70, 46.15),
    ("pack_up", 46.80, 50.20),
    ("tag_along", 50.80, 54.65),
    ("triumphant_return", 55.50, 59.50),
    ("casualty_math", 60.70, 63.80),
    ("abolished_army", 63.80, 69.10),
]

PAUSE_SEC = 0.45
pause_samples = np.zeros(int(PAUSE_SEC * sr), dtype=audio_samples.dtype)

for idx, (key, s_start, s_end) in enumerate(SPAN_ESTIMATES):
    line_num = idx + 1
    # Slice audio
    idx_start = int(s_start * sr)
    idx_end = min(int(s_end * sr), len(audio_samples))
    chunk = audio_samples[idx_start:idx_end]
    
    # Record shot start
    shot_start[key] = int(round(current_time * 30))
    shot_real[key] = round(current_time, 3)
    
    # Collect words belonging to this span
    chunk_dur = len(chunk) / sr
    line_words_raw = [w for w in all_whisper_words if w["start"] >= s_start - 0.2 and w["end"] <= s_end + 0.25]
    
    # If any word falls outside slightly, clamp to chunk
    for w in line_words_raw:
        rel_s = max(0.0, w["start"] - s_start)
        rel_e = min(chunk_dur, w["end"] - s_start)
        abs_s = round(current_time + rel_s, 3)
        abs_e = round(current_time + rel_e, 3)
        if abs_e > abs_s:
            master_words.append([w["word"], abs_s, abs_e])
    
    assembled_audio.append(chunk)
    current_time += chunk_dur
    
    # Add pause between sentences (except last)
    if idx < len(SPAN_ESTIMATES) - 1:
        assembled_audio.append(pause_samples)
        current_time += PAUSE_SEC

final_audio = np.concatenate(assembled_audio)
wavfile.write(OUT_WAV, sr, final_audio)
print(f"Master voice assembled: {len(final_audio)/sr:.2f}s ({OUT_WAV})")

TOTAL_SEC = len(final_audio) / sr
TOTAL_FRAMES = int(np.ceil(TOTAL_SEC * 30)) + 15 # small end hold

print(f"Total duration: {TOTAL_SEC:.2f}s -> {TOTAL_FRAMES} frames @ 30fps")

# Save words.json
words_data = {
    "words": [{"w": w[0], "s": w[1], "e": w[2]} for w in master_words]
}
with open(WORDS_JSON, "w", encoding="utf-8") as f:
    json.dump(words_data, f, indent=2)
# Also copy to video dir
shutil.copyfile(WORDS_JSON, os.path.join(VIDEO_DIR, "words.json"))
print(f"Saved words.json ({len(master_words)} words)")

# Build CAPS (word pairs for kinetic caption display)
caps = []
for i in range(0, len(master_words), 3):
    caps.append([i, min(i + 2, len(master_words) - 1)])

# Generate timeline.ts
timeline_content = f"""// GENERATED timeline for 09_liechtenstein (The Army of Eighty-One)
// Synthesized with Google TTS Umbriel
export const FPS = 30;
export const OLD_TOTAL = {TOTAL_FRAMES};
export const TOTAL = {TOTAL_FRAMES};
export const WORDS: [string, number, number][] = {json.dumps(master_words)};
export const WORDS_REAL = WORDS;
export const CAPS: [number, number][] = {json.dumps(caps)};
export const SHOT_START: Record<string, number> = {json.dumps(shot_start, indent=2)};
export const SHOT_REAL: Record<string, number> = {json.dumps(shot_real, indent=2)};
export const END_REAL = {TOTAL_SEC:.3f};
export const VOICE_END = {TOTAL_SEC:.3f};
export const WARP: [number, number][] = [[0, 0], [{TOTAL_SEC:.3f}, {TOTAL_SEC:.3f}]];
export const warp = (t: number) => t;

export const SCENES = {json.dumps(SCENES, indent=2)};
"""

with open(TIMELINE_TS, "w", encoding="utf-8") as f:
    f.write(timeline_content)
print(f"Generated timeline.ts ({TIMELINE_TS})")
