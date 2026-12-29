import os
import json
import re
import numpy as np
import scipy.io.wavfile as wavfile
import shutil

ROOT = os.path.abspath(r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato")
CODE_DIR = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code")
VIDEO_DIR = os.path.join(CODE_DIR, "src", "videos", "10_rainmaker")
PUB_DIR = os.path.join(CODE_DIR, "public", "rainmaker")
os.makedirs(VIDEO_DIR, exist_ok=True)
os.makedirs(PUB_DIR, exist_ok=True)

RAW_JSON = os.path.join(PUB_DIR, "whisper_raw.json")
SRC_WAV = os.path.join(PUB_DIR, "gemini_voice.wav")
OUT_WAV = os.path.join(PUB_DIR, "voice.wav")
WORDS_JSON = os.path.join(PUB_DIR, "words.json")
TIMELINE_TS = os.path.join(VIDEO_DIR, "timeline.ts")

with open(RAW_JSON, 'r', encoding='utf-8') as f:
    whisper_data = json.load(f)

raw_words = []
for seg in whisper_data["segments"]:
    for w in seg.get("words", []):
        word_str = w["word"].strip()
        if word_str:
            raw_words.append({
                "word": word_str,
                "start": w["start"],
                "end": w["end"]
            })

sr, audio_samples = wavfile.read(SRC_WAV)

# Define our 11 scenes with clean boundary words from whisper
# Seg 01 [0.00s -> 5.00s]: In 1916, San Diego was in the middle of a brutal bone dry drought.
# Seg 02 [5.52s -> 11.24s]: Their reservoirs were completely empty...
# Seg 03-04 [12.22s -> 19.46s]: Enter Charles Hatfield... from the sky.
# Seg 05-06 [20.38s -> 27.18s]: He marched into City Hall... to the brim.
# Seg 07-08 [28.06s -> 35.66s]: The city signed the contract... into the clouds.
# Seg 09 [36.54s -> 40.38s]: At first, the town's vote laughed at him... pitch-black.
# Seg 10 [40.98s -> 45.76s]: It didn't just rain... without stopping.
# Seg 11-12 [46.84s -> 53.82s]: Rivers overflowed... wall of water.
# Seg 13-14 [54.62s -> 61.44s]: Downtown San Diego was completely submerged... floating cars.
# Seg 15 [62.16s -> 68.12s]: When the sun finally came out... $10,000 paycheck,
# Seg 16-17 [68.64s -> 75.58s]: but the mayor handed him... for his life.

SCENE_DEFS = [
    ("hook_drought", 0, "In", 13, "drought."),
    ("empty_reservoirs", 14, "Their", 28, "desperate."),
    ("enter_hatfield", 29, "Enter", 50, "sky."),
    ("the_bargain", 51, "He", 73, "brim."),
    ("chemical_tower", 74, "The", 96, "clouds."),
    ("gathering_storm", 97, "At", 111, "-black."),
    ("the_deluge", 112, "It", 123, "stopping."),
    ("dam_burst", 124, "Rivers", 142, "water."),
    ("flooded_city", 143, "Downtown", 161, "cars."),
    ("payday_return", 162, "When", 179, "paycheck,"),
    ("the_bill", 180, "but", 200, "life.")
]

print(f"Total words in whisper transcription: {len(raw_words)}")
for idx, (s_name, w_start_i, w_start_exp, w_end_i, w_end_exp) in enumerate(SCENE_DEFS):
    w_start = raw_words[min(w_start_i, len(raw_words)-1)]
    w_end = raw_words[min(w_end_i, len(raw_words)-1)]
    print(f"Scene {idx+1:02d} [{s_name}]: '{w_start['word']}' ({w_start['start']:.2f}s) -> '{w_end['word']}' ({w_end['end']:.2f}s)")

PAUSE_SEC = 0.50
pause_samples = np.zeros(int(PAUSE_SEC * sr), dtype=audio_samples.dtype)

assembled_audio = []
master_words_tuples = []
master_words_dict = []
current_time = 0.0
shot_start = {}
shot_real = {}

for idx, (s_name, w_start_i, _, w_end_i, _) in enumerate(SCENE_DEFS):
    shot_start[s_name] = round(current_time * 30)
    shot_real[s_name] = round(current_time, 3)
    
    seg_start_time = raw_words[w_start_i]["start"]
    seg_end_time = raw_words[w_end_i]["end"]
    
    # Extra small safety padding around audio slice
    slice_start_sec = max(0.0, seg_start_time - 0.05)
    slice_end_sec = min(len(audio_samples) / sr, seg_end_time + 0.10)
    
    s_idx = int(slice_start_sec * sr)
    e_idx = int(slice_end_sec * sr)
    audio_slice = audio_samples[s_idx:e_idx]
    
    time_offset = current_time - slice_start_sec
    
    for w_i in range(w_start_i, w_end_i + 1):
        w_obj = raw_words[w_i]
        new_s = round(w_obj["start"] + time_offset, 3)
        new_e = round(w_obj["end"] + time_offset, 3)
        master_words_tuples.append([w_obj["word"], new_s, new_e])
        master_words_dict.append({"word": w_obj["word"], "start": new_s, "end": new_e})
    
    assembled_audio.append(audio_slice)
    current_time += (len(audio_slice) / sr)
    
    # Add mandatory 0.5s pause between scenes (except after the final scene)
    if idx < len(SCENE_DEFS) - 1:
        assembled_audio.append(pause_samples)
        current_time += PAUSE_SEC

final_audio = np.concatenate(assembled_audio)
wavfile.write(OUT_WAV, sr, final_audio)
dur = len(final_audio) / sr
total_frames = int(round(dur * 30))

print(f"Master audio written: {OUT_WAV}")
print(f"Total duration: {dur:.2f}s, Total frames: {total_frames}")

# Generate CAPS: 1-3 words, break on punctuation or pause > 0.25s
caps = []
i = 0
while i < len(master_words_tuples):
    j = i
    while j + 1 < len(master_words_tuples) and j - i < 2 and not re.search(r'[,.?!;:]$', master_words_tuples[j][0]) and master_words_tuples[j + 1][1] - master_words_tuples[j][2] <= 0.25:
        j += 1
    caps.append([i, j])
    i = j + 1

# Write words.json
with open(WORDS_JSON, "w", encoding="utf-8") as f:
    json.dump(master_words_dict, f, indent=2)
with open(os.path.join(VIDEO_DIR, "words.json"), "w", encoding="utf-8") as f:
    json.dump(master_words_dict, f, indent=2)

# Write timeline.ts
timeline_content = f"""// Auto-generated deterministic timeline for 10_rainmaker (The Rainmaker Who Drowned San Diego)
// Google TTS Umbriel with exact word boundaries & mandatory 0.5s pause
export const FPS = 30;
export const OLD_TOTAL = {total_frames};
export const TOTAL = {total_frames};
export const VOICE_END = {dur:.3f};
export const END_REAL = {dur:.3f};
export const WARP: [number, number][] = [[0, 0], [{dur:.3f}, {dur:.3f}]];
export const warp = (t: number) => t;

export const WORDS: [string, number, number][] = {json.dumps(master_words_tuples)};
export const WORDS_REAL = WORDS;

export const CAPS: [number, number][] = {json.dumps(caps)};

export const SHOTS: Record<string, number> = {json.dumps(shot_start, indent=2)};
export const SHOT_START: Record<string, number> = SHOTS;
export const SHOT_REAL: Record<string, number> = {json.dumps(shot_real, indent=2)};

export const SHOT_DURATIONS: Record<string, number> = {{
"""

shot_keys = list(shot_start.keys())
for i, k in enumerate(shot_keys):
    next_f = shot_start[shot_keys[i + 1]] if i + 1 < len(shot_keys) else total_frames
    d_f = next_f - shot_start[k]
    timeline_content += f"  {k}: {d_f},\n"

timeline_content += "};\n"

with open(TIMELINE_TS, "w", encoding="utf-8") as f:
    f.write(timeline_content)

print(f"Generated {TIMELINE_TS} with {len(shot_start)} shots and {len(master_words_tuples)} words.")
