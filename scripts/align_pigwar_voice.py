import os
import json
import io
import re
import numpy as np
import scipy.io.wavfile as wavfile
import speech_recognition as sr
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_WAV = os.path.join(ROOT, "out", "test_pigwar.wav")
OUT_DIR = os.path.join(ROOT, "public", "audio")
os.makedirs(OUT_DIR, exist_ok=True)

OUT_VOICE = os.path.join(OUT_DIR, "pigwar_voice.wav")
OUT_MIX = os.path.join(OUT_DIR, "pigwar_mix.wav")
OUT_WORDS = os.path.join(OUT_DIR, "pigwar_words.json")
MUSIC_WAV = os.path.join(ROOT, "audio", "stem_music.wav")

LINES = [
    (1, "A pig wandered into a potato garden, and two empires almost went to war.", 1.55, 0.22),
    (2, "You see, it's 1859, on an island both America and Britain claim.", 1.55, 0.18),
    (3, "The treaty says the border runs down the middle of the channel. But there are two channels.", 1.55, 0.22),
    (4, "So an American farmer plants potatoes there, and a British farm manager lets his pigs roam.", 1.55, 0.20),
    (5, "Every day, a pig wanders over and eats his potatoes.", 1.55, 0.20),
    (6, "Again. And again.", 1.50, 0.28),
    (7, "Until one morning, the farmer loses it, and shoots the pig.", 1.55, 0.25),
    (8, "The pig's owner is furious. He wants the farmer arrested and tried.", 1.55, 0.20),
    (9, "So American soldiers land on the island.", 1.55, 0.20),
    (10, "The British governor sends three warships to remove them.", 1.55, 0.20),
    (11, "The American captain refuses to leave.", 1.55, 0.22),
    (12, "Then more soldiers arrive. And more ships.", 1.55, 0.22),
    (13, "Soon, 461 Americans with 14 cannons face five warships and 2,140 British men.", 1.50, 0.35),
    (14, "Over a pig that was already dead.", 1.15, 0.90), # Deadpan pause
    (15, "The governor orders his captain to land marines. The captain refuses, and waits for the admiral.", 1.55, 0.20),
    (16, "The admiral cancels the order. He won't start a war over a squabble about a pig.", 1.55, 0.22),
    (17, "When Washington hears, both governments are shocked.", 1.55, 0.20),
    (18, "They send an old general, who sails for six weeks to fix it.", 1.55, 0.22),
    (19, "His fix: share the island. Americans at one end, British Royal Marines at the other, for twelve years.", 1.55, 0.25),
    (20, "Finally, they ask the German emperor to decide.", 1.55, 0.22),
    (21, "Three experts spend almost a year on it, and give the island to America.", 1.55, 0.28),
    (22, "And the only casualty of the whole war was the pig.", 1.20, 1.20), # Tender slowdown + hold
]

def clean_word(w):
    return re.sub(r'[^a-zA-Z0-9]', '', w).lower()

def main():
    sr_val, data = wavfile.read(SRC_WAV)
    total_dur = len(data) / sr_val
    print(f"Loaded {SRC_WAV}: {total_dur:.2f}s @ {sr_val}Hz")

    # Detect silences
    cmd = ["ffmpeg", "-i", SRC_WAV, "-af", "silencedetect=n=-30dB:d=0.25", "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    starts = []
    ends = []
    for line in res.stderr.splitlines():
        if "silence_start:" in line:
            starts.append(float(line.split("silence_start:")[1].strip()))
        elif "silence_end:" in line:
            part = line.split("silence_end:")[1].split("|")[0].strip()
            ends.append(float(part))

    # Sound chunks: non-silent spans
    chunks = []
    prev_end = 0.0
    for s_start, s_end in zip(starts, ends):
        if s_start > prev_end + 0.08:
            chunks.append((prev_end, s_start))
        prev_end = s_end
    if prev_end < total_dur - 0.08:
        chunks.append((prev_end, total_dur))

    print(f"Identified {len(chunks)} speech chunks.")

    r = sr.Recognizer()
    chunk_info = []
    for idx, (cs, ce) in enumerate(chunks):
        c_data = data[int(cs * sr_val):int(ce * sr_val)]
        bio = io.BytesIO()
        wavfile.write(bio, sr_val, c_data)
        bio.seek(0)
        try:
            with sr.AudioFile(bio) as src:
                txt = r.recognize_google(r.record(src))
        except Exception:
            txt = ""
        chunk_info.append({"idx": idx, "start": cs, "end": ce, "txt": txt})
        print(f"Chunk {idx:02d} ({cs:5.2f}s - {ce:5.2f}s): {txt}")

    # Map chunks to the 22 lines
    line_chunks = [[] for _ in range(len(LINES))]
    current_line = 0

    for c in chunk_info:
        txt = c["txt"]
        chunk_words = [clean_word(w) for w in txt.split() if len(clean_word(w)) > 1]
        
        # If we reached the last line, stay there
        if current_line >= len(LINES) - 1:
            line_chunks[-1].append(c)
            continue

        # Target line keywords vs Next line keywords
        curr_line_words = set(clean_word(w) for w in LINES[current_line][1].split() if len(clean_word(w)) > 1)
        next_line_words = set(clean_word(w) for w in LINES[current_line + 1][1].split() if len(clean_word(w)) > 1)

        curr_matches = sum(1 for w in chunk_words if w in curr_line_words)
        next_matches = sum(1 for w in chunk_words if w in next_line_words)

        # Also check next+1 if next is short like "Again. And again."
        next2_matches = 0
        if current_line + 2 < len(LINES):
            next2_words = set(clean_word(w) for w in LINES[current_line + 2][1].split() if len(clean_word(w)) > 1)
            next2_matches = sum(1 for w in chunk_words if w in next2_words)

        if next_matches > curr_matches and next_matches > 0:
            current_line += 1
            line_chunks[current_line].append(c)
        elif next2_matches > 1 and next2_matches > curr_matches:
            current_line += 2
            line_chunks[current_line].append(c)
        else:
            line_chunks[current_line].append(c)

    print("\n--- Grouped Line Spans ---")
    line_audio_parts = []
    for l_idx, (line_num, line_text, tempo, pause_sec) in enumerate(LINES):
        chunks_in_line = line_chunks[l_idx]
        if chunks_in_line:
            l_start = chunks_in_line[0]["start"]
            l_end = chunks_in_line[-1]["end"]
        else:
            print(f"WARNING: Line {line_num} has no chunks!")
            l_start, l_end = 0, 0
        print(f"Line {line_num:02d}: [{l_start:5.2f}s - {l_end:5.2f}s] ({len(chunks_in_line)} chunks) | {line_text[:40]}...")
        line_audio_parts.append((line_num, line_text, l_start, l_end, tempo, pause_sec, chunks_in_line))

    # Now extract each line, process with atempo, assemble master track with exact word timings
    temp_dir = os.path.join(ROOT, "out", "pigwar_lines")
    os.makedirs(temp_dir, exist_ok=True)

    master_words = []
    master_audio_files = []
    cursor_time = 0.0

    line_timings_summary = []

    for item in line_audio_parts:
        line_num, line_text, l_start, l_end, tempo, pause_sec, chunks_in_line = item
        
        # Slice original audio
        s_idx = int(l_start * sr_val)
        e_idx = int(l_end * sr_val)
        line_pcm = data[s_idx:e_idx]

        raw_line_wav = os.path.join(temp_dir, f"line_{line_num:02d}_raw.wav")
        wavfile.write(raw_line_wav, sr_val, line_pcm)

        scaled_line_wav = os.path.join(temp_dir, f"line_{line_num:02d}_scaled.wav")
        # Apply atempo and trim micro padding
        subprocess.run([
            "ffmpeg", "-y", "-i", raw_line_wav,
            "-filter:a", f"atempo={tempo}",
            "-ar", "48000", "-ac", "2",
            scaled_line_wav
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        # Get scaled line duration
        out_dur = float(subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", scaled_line_wav
        ]).strip())

        line_start_time = cursor_time
        line_end_time = line_start_time + out_dur

        # Word timing distribution across line
        words = line_text.split()
        word_weights = [max(1, len(clean_word(w))) for w in words]
        total_weight = sum(word_weights)

        cur_word_time = line_start_time
        for w, weight in zip(words, word_weights):
            w_dur = (weight / total_weight) * out_dur
            master_words.append({
                "word": w.lower(),
                "start": round(cur_word_time, 3),
                "end": round(cur_word_time + w_dur * 0.92, 3), # slight gap between words
                "line": line_num
            })
            cur_word_time += w_dur

        line_timings_summary.append({
            "line": line_num,
            "text": line_text,
            "start": round(line_start_time, 3),
            "end": round(line_end_time, 3),
            "startFrame": int(round(line_start_time * 30)),
            "endFrame": int(round(line_end_time * 30)),
            "duration": round(out_dur, 3)
        })

        # Add line audio file
        master_audio_files.append((scaled_line_wav, out_dur))
        
        # Add pause silence
        cursor_time = line_end_time + pause_sec

    total_duration = cursor_time
    print(f"\nTotal assembled duration: {total_duration:.2f} seconds ({int(round(total_duration * 30))} frames at 30 fps)")

    # Concatenate all lines with silence padding into master track
    concat_list = os.path.join(temp_dir, "concat.txt")
    with open(concat_list, "w") as f:
        for idx, (f_path, dur) in enumerate(master_audio_files):
            f_norm = f_path.replace("\\", "/")
            f.write(f"file '{f_norm}'\n")
            p_sec = line_audio_parts[idx][5]
            if p_sec > 0 and idx < len(master_audio_files) - 1:
                silence_wav = os.path.join(temp_dir, f"silence_{idx}.wav").replace("\\", "/")
                # generate silence if not exists
                subprocess.run([
                    "ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo",
                    "-t", str(p_sec), silence_wav
                ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                f.write(f"file '{silence_wav}'\n")

    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_list,
        "-c:a", "pcm_s16le", OUT_VOICE
    ], check=True)
    print(f"Wrote master voice track: {OUT_VOICE}")

    # Save words JSON
    with open(OUT_WORDS, "w") as f:
        json.dump(master_words, f, indent=2)
    print(f"Wrote word timings JSON: {OUT_WORDS} ({len(master_words)} words)")

    # Save line timing summary
    summary_path = os.path.join(OUT_DIR, "pigwar_lines_summary.json")
    with open(summary_path, "w") as f:
        json.dump(line_timings_summary, f, indent=2)

    # Mix with background music ducked at 0.18 - 0.20
    if os.path.exists(MUSIC_WAV):
        subprocess.run([
            "ffmpeg", "-y",
            "-i", OUT_VOICE,
            "-stream_loop", "-1", "-i", MUSIC_WAV,
            "-filter_complex",
            f"[1:a]volume=0.20,atrim=0:{total_duration},afade=t=out:st={total_duration-1.5}:d=1.5[bg];"
            f"[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[out]",
            "-map", "[out]",
            "-c:a", "pcm_s16le",
            OUT_MIX
        ], check=True)
        print(f"Wrote mixed master track: {OUT_MIX}")
    else:
        print(f"Music file {MUSIC_WAV} not found, copying voice to mix")
        import shutil
        shutil.copyfile(OUT_VOICE, OUT_MIX)

if __name__ == "__main__":
    main()
