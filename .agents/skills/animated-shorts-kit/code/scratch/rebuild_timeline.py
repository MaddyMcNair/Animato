import os
import json
import re
import numpy as np
import scipy.io.wavfile as wavfile

ROOT = os.path.abspath(r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato")
CODE_DIR = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code")
VIDEO_DIR = os.path.join(CODE_DIR, "src", "videos", "09_liechtenstein")
PUB_DIR = os.path.join(CODE_DIR, "public", "liechtenstein")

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

# Exact clean boundaries based on word timestamps
SPAN_BOUNDARIES = [
    ("hook_friend", 0.00, 7.10),
    ("mobilization", 8.20, 12.75),       # ends clean after 'war,'
    ("inspection", 13.15, 18.52),        # starts clean on 'So the prince...'
    ("mountain_pass", 19.20, 23.25),
    ("no_italians", 23.80, 26.96),
    ("no_shots", 27.40, 30.85),          # ends clean after 'spotted,'
    ("camping_trip", 31.10, 34.66),      # starts clean on 'So instead of fighting...'
    ("beer_cards", 35.40, 40.62),        # starts clean on 'Every afternoon...'
    ("austrian_officer", 41.70, 46.12),
    ("pack_up", 46.80, 50.18),
    ("tag_along", 50.80, 54.60),
    ("triumphant_return", 55.20, 59.50), # starts clean on 'So 80 men...'
    ("casualty_math", 60.40, 63.78),     # starts clean on 'That\'s an official...'
    ("abolished_army", 64.35, 69.10),    # starts clean on 'And right after...'
]

PAUSE_SEC = 0.50
pause_samples = np.zeros(int(PAUSE_SEC * sr), dtype=audio_samples.dtype)

assembled_audio = []
master_words_tuples = []
master_words_dict = []
current_time = 0.0

shot_start = {}
shot_real = {}

TYPO_MAP = {
    "lichtenstein": "Liechtenstein",
    "lichtenstein,": "Liechtenstein,",
    "marchome.": "march home.",
    "marchome": "march home",
    "you": "he",
}

for idx, (key, s_start, s_end) in enumerate(SPAN_BOUNDARIES):
    i_start = int(s_start * sr)
    i_end = min(int(s_end * sr), len(audio_samples))
    chunk = audio_samples[i_start:i_end]

    shot_start[key] = round(current_time, 3)
    shot_real[key] = round(current_time, 3)

    span_words = [w for w in raw_words if w["start"] >= s_start - 0.05 and w["end"] <= s_end + 0.08]
    time_offset = current_time - s_start

    for w in span_words:
        w_text = w["word"]
        clean_key = w_text.lower().strip()
        if clean_key in TYPO_MAP:
            w_text = TYPO_MAP[clean_key]
        
        st = round(w["start"] + time_offset, 3)
        en = round(w["end"] + time_offset, 3)
        master_words_tuples.append([w_text, st, en])
        master_words_dict.append({
            "word": w_text,
            "start": st,
            "end": en,
            "shot": key
        })

    assembled_audio.append(chunk)
    current_time += len(chunk) / sr

    if idx < len(SPAN_BOUNDARIES) - 1:
        assembled_audio.append(pause_samples)
        current_time += PAUSE_SEC

final_audio = np.concatenate(assembled_audio)
wavfile.write(OUT_WAV, sr, final_audio)
total_sec = len(final_audio) / sr
total_frames = int(round(total_sec * 30))

with open(WORDS_JSON, 'w', encoding='utf-8') as f:
    json.dump(master_words_dict, f, indent=2)

# Build 1-2 word caption index pairs: [start_word_idx, end_word_idx]
caps_indices = []
i = 0
while i < len(master_words_tuples):
    if i + 1 < len(master_words_tuples):
        # group 2 words if they are close in time
        if master_words_tuples[i+1][1] - master_words_tuples[i][2] < 0.40:
            caps_indices.append([i, i + 1])
            i += 2
            continue
    caps_indices.append([i, i])
    i += 1

words_json_str = json.dumps(master_words_tuples)
caps_json_str = json.dumps(caps_indices)

timeline_ts_content = f"""// Auto-generated deterministic timeline for 09_liechtenstein
// Google TTS Umbriel with exact word boundaries & mandatory 0.5s pause
export const FPS = 30;
export const TOTAL = {total_frames};

export const WORDS: [string, number, number][] = {words_json_str};

export const WORDS_REAL = WORDS;

export const CAPS: [number, number][] = {caps_json_str};

export const SHOTS: Record<string, number> = {{
"""

for key, _, _ in SPAN_BOUNDARIES:
    frame = int(round(shot_start[key] * 30))
    timeline_ts_content += f"  {key}: {frame},\n"

timeline_ts_content += "};\n\nexport const SHOT_REAL: Record<string, number> = {\n"

for key, _, _ in SPAN_BOUNDARIES:
    st = shot_real[key]
    timeline_ts_content += f"  {key}: {st:.3f},\n"

timeline_ts_content += "};\n\nexport const SCENES: {name: string; start: number; text: string}[] = [\n"

for key, _, _ in SPAN_BOUNDARIES:
    st = shot_start[key]
    timeline_ts_content += f"  {{name: '{key}', start: {st:.3f}, text: '{key}'}},\n"

timeline_ts_content += "];\n"

with open(TIMELINE_TS, 'w', encoding='utf-8') as f:
    f.write(timeline_ts_content)

print(f"Generated {TIMELINE_TS} with {len(SPAN_BOUNDARIES)} scenes, {len(master_words_tuples)} words, {len(caps_indices)} captions.")
