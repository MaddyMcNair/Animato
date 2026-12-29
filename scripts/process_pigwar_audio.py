import json
import os
import re
import subprocess
import numpy as np
import scipy.io.wavfile as wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_WAV = os.path.join(ROOT, "out", "test_pigwar.wav")
PUB_DIR = os.path.join(ROOT, "public", "audio")
os.makedirs(PUB_DIR, exist_ok=True)

OUT_VOICE = os.path.join(PUB_DIR, "pigwar_voice.wav")
OUT_MIX = os.path.join(PUB_DIR, "pigwar_mix.wav")
OUT_WORDS = os.path.join(PUB_DIR, "pigwar_words.json")
OUT_SHOTS = os.path.join(PUB_DIR, "pigwar_shots.json")
MUSIC_WAV = os.path.join(ROOT, "audio", "stem_music.wav")

with open(os.path.join(ROOT, "out", "whisper_pigwar.json"), "r", encoding="utf-8") as f:
    whisper_data = json.load(f)

# Flatten all words with start and end
all_words = []
for seg in whisper_data["segments"]:
    for w in seg.get("words", []):
        clean = re.sub(r"[^a-zA-Z0-9]", "", w["word"]).lower()
        all_words.append({
            "word": clean,
            "raw": w["word"].strip(),
            "start": w["start"],
            "end": w["end"]
        })

print(f"Total words from Whisper: {len(all_words)}")

# 22 EXACT lines requested by user
EXACT_LINES = [
    "A pig wandered into a potato garden, and two empires almost went to war.",
    "You see, it's 1859, on an island both America and Britain claim.",
    "The treaty says the border runs down the middle of the channel. But there are two channels.",
    "So an American farmer plants potatoes there, and a British farm manager lets his pigs roam.",
    "Every day, a pig wanders over and eats his potatoes.",
    "Again. And again.",
    "Until one morning, the farmer loses it, and shoots the pig.",
    "The pig's owner is furious. He wants the farmer arrested and tried.",
    "So American soldiers land on the island.",
    "The British governor sends three warships to remove them.",
    "The American captain refuses to leave.",
    "Then more soldiers arrive. And more ships.",
    "Soon, 461 Americans with 14 cannons face five warships and 2,140 British men.",
    "Over a pig that was already dead.",
    "The governor orders his captain to land marines. The captain refuses, and waits for the admiral.",
    "The admiral cancels the order. He won't start a war over a squabble about a pig.",
    "When Washington hears, both governments are shocked.",
    "They send an old general, who sails for six weeks to fix it.",
    "His fix: share the island. Americans at one end, British Royal Marines at the other, for twelve years.",
    "Finally, they ask the German emperor to decide.",
    "Three experts spend almost a year on it, and give the island to America.",
    "And the only casualty of the whole war was the pig."
]

# Find start and end timestamps in all_words for each line
word_ptr = 0
line_boundaries = []

for l_idx, line_text in enumerate(EXACT_LINES):
    target_words = [re.sub(r"[^a-zA-Z0-9]", "", w).lower() for w in line_text.split() if re.sub(r"[^a-zA-Z0-9]", "", w)]
    n_target = len(target_words)
    
    first_word = target_words[0]
    last_word = target_words[-1]

    # Find matching first word starting from word_ptr
    start_idx = word_ptr
    while start_idx < len(all_words) and all_words[start_idx]["word"] != first_word:
        start_idx += 1
    
    if start_idx >= len(all_words):
        # Fallback to current pointer
        start_idx = word_ptr
        
    end_idx = min(len(all_words) - 1, start_idx + n_target - 1)
    # Search within window of +/- 3 words for the last word
    for test_idx in range(max(start_idx, end_idx - 3), min(len(all_words), end_idx + 4)):
        if all_words[test_idx]["word"] == last_word:
            end_idx = test_idx
            break

    if l_idx == 5: # Line 6: "Again. And again."
        # Needs to match the second "again"
        start_idx = word_ptr
        end_idx = start_idx + 2 # "Again", "and", "again"
        l_start = 26.75
        l_end = 28.95
    elif l_idx == 6: # Line 7: "Until one morning..."
        l_start = 29.30
        l_end = 33.40
    else:
        l_start = max(0.0, all_words[start_idx]["start"] - 0.05)
        l_end = min(100.12, all_words[end_idx]["end"] + 0.08)

    # Tempo and pause per line:
    # Slightly relaxed tempo (~0.915x speed) so phrases have ~0.5s more breathing room (~3.4-3.5 words/sec).
    # Deadpan beat on line 14, tender slow deceleration on line 22.
    if l_idx == 13: # Line 14: Deadpan
        tempo = 1.05
        pause = 1.10
    elif l_idx == 21: # Line 22: Slow down finale
        tempo = 1.05
        pause = 1.40
    elif l_idx in [5]: # Line 6: "Again. And again."
        tempo = 1.32
        pause = 0.35
    else:
        tempo = 1.42
        pause = 0.32

    line_boundaries.append({
        "line": l_idx + 1,
        "text": line_text,
        "raw_start": l_start,
        "raw_end": l_end,
        "tempo": tempo,
        "pause": pause,
        "start_word_idx": start_idx,
        "end_word_idx": end_idx
    })
    
    print(f"Line {l_idx+1:02d} [{l_start:5.2f}s - {l_end:5.2f}s] ({end_idx - start_idx + 1}/{n_target} words): {line_text[:45]}...")
    word_ptr = end_idx + 1

# Process audio slices with atempo and assemble
sr_val, data = wavfile.read(SRC_WAV)
temp_dir = os.path.join(ROOT, "out", "pigwar_slices")
os.makedirs(temp_dir, exist_ok=True)

cursor_time = 0.0
final_words = []
final_shots = []
master_audio_files = []

for b in line_boundaries:
    line_num = b["line"]
    line_text = b["text"]
    s_idx = int(b["raw_start"] * sr_val)
    e_idx = int(b["raw_end"] * sr_val)
    slice_pcm = data[s_idx:e_idx]

    raw_wav = os.path.join(temp_dir, f"line_{line_num:02d}_raw.wav")
    wavfile.write(raw_wav, sr_val, slice_pcm)

    scaled_wav = os.path.join(temp_dir, f"line_{line_num:02d}_scaled.wav")
    subprocess.run([
        "ffmpeg", "-y", "-i", raw_wav,
        "-filter:a", f"atempo={b['tempo']}",
        "-ar", "48000", "-ac", "2",
        scaled_wav
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    dur = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", scaled_wav
    ]).strip())

    line_start_time = cursor_time
    line_end_time = line_start_time + dur

    # Build word timestamps distributed across this line duration
    words = line_text.split()
    weights = [max(1, len(re.sub(r'[^a-zA-Z0-9]', '', w))) for w in words]
    total_w = sum(weights)
    w_cur = line_start_time
    for w, weight in zip(words, weights):
        w_dur = (weight / total_w) * dur
        final_words.append({
            "word": w.lower(),
            "start": round(w_cur, 3),
            "end": round(w_cur + w_dur * 0.94, 3),
            "line": line_num
        })
        w_cur += w_dur

    start_frame = int(round(line_start_time * 30))
    end_frame = int(round(line_end_time * 30))
    pause_frames = int(round(b["pause"] * 30))

    final_shots.append({
        "line": line_num,
        "text": line_text,
        "startSec": round(line_start_time, 3),
        "endSec": round(line_end_time, 3),
        "startFrame": start_frame,
        "endFrame": end_frame,
        "totalEndFrame": end_frame + pause_frames,
        "durationSec": round(dur, 3),
        "durationFrames": end_frame - start_frame,
        "pauseFrames": pause_frames
    })

    master_audio_files.append((scaled_wav, b["pause"]))
    cursor_time = line_end_time + b["pause"]

total_sec = cursor_time
total_frames = int(round(total_sec * 30))
print(f"\nTotal Assembled Pig War Duration: {total_sec:.2f} seconds ({total_frames} frames at 30 fps)")

# Concatenate all lines into master voice wav
concat_txt = os.path.join(temp_dir, "concat.txt")
with open(concat_txt, "w") as f:
    for idx, (wav_file, pause_sec) in enumerate(master_audio_files):
        f_norm = wav_file.replace("\\", "/")
        f.write(f"file '{f_norm}'\n")
        if pause_sec > 0:
            sil_wav = os.path.join(temp_dir, f"sil_{idx}.wav").replace("\\", "/")
            subprocess.run([
                "ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
                "-t", str(pause_sec), sil_wav
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            f.write(f"file '{sil_wav}'\n")

subprocess.run([
    "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_txt,
    "-c:a", "pcm_s16le", OUT_VOICE
], check=True)
print(f"Saved master voice: {OUT_VOICE}")

# Save words JSON
with open(OUT_WORDS, "w") as f:
    json.dump(final_words, f, indent=2)
print(f"Saved words: {OUT_WORDS} ({len(final_words)} words)")

# Save shots JSON
with open(OUT_SHOTS, "w") as f:
    json.dump(final_shots, f, indent=2)
print(f"Saved shots: {OUT_SHOTS}")

# Mix with background music ducked at volume 0.18 - 0.20
if os.path.exists(MUSIC_WAV):
    subprocess.run([
        "ffmpeg", "-y",
        "-i", OUT_VOICE,
        "-stream_loop", "-1", "-i", MUSIC_WAV,
        "-filter_complex",
        f"[1:a]volume=0.20,atrim=0:{total_sec},afade=t=out:st={total_sec-1.5}:d=1.5[bg];"
        f"[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[out]",
        "-map", "[out]",
        "-c:a", "pcm_s16le",
        OUT_MIX
    ], check=True)
    print(f"Saved master mix: {OUT_MIX}")
else:
    import shutil
    shutil.copyfile(OUT_VOICE, OUT_MIX)
    print("Copied voice to mix.")
