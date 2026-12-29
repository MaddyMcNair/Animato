import os
import sys
import json
import re
import wave
import subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "voice", "gravity")
LINES_DIR = os.path.join(OUT_DIR, "lines")

LINES = [
    (1, "You could cross the entire planet in thirty-eight minutes, without an engine.", 0.50),
    (2, "Imagine you dig a hole straight through the center of the Earth.", 0.50),
    (3, "Twelve thousand kilometers.", 0.50),
    (4, "Let's ignore the molten rock, and pretend you pumped out all the air.", 0.50),
    (5, "We're being nice.", 0.50),
    (6, "Now you jump in.", 0.50),
    (7, "At first, you just fall.", 0.50),
    (8, "And every second, you go faster.", 0.50),
    (9, "About twenty minutes in, you're doing twenty-eight thousand kilometers per hour.", 0.50),
    (10, "That's twenty-three times the speed of sound.", 0.50),
    (11, "And you're not even in a rocket.", 0.50),
    (12, "Then you pass the center, and the Earth's gravity starts pulling you back.", 0.50),
    (13, "You slow down.", 0.50),
    (14, "And down.", 0.50),
    (15, "And right when you reach the other side, you stop.", 0.50),
    (16, "Perfectlyn. Zero speed.", 0.50),
    (17, "You hover there for one second, and then you start falling back in.", 0.50),
    (18, "So grab the edge.", 0.40),
    (19, "Fast.", 0.50),
    (20, "Unless you want to do the whole thing again.", 0.40),
    (21, "Forever.", 0.50),
    (22, "And if you dug this from India, you'd pop out in the middle of the Pacific Ocean.", 0.50),
    (23, "Enjoy your swim.", 0.55),
    (24, "Now here's the weird part.", 0.50),
    (25, "You'd think a shorter tunnel would be faster.", 0.50),
    (26, "It's not.", 0.50),
    (27, "A tunnel to the next town takes about forty minutes too.", 0.50),
    (28, "You see, a short tunnel is almost flat, so gravity barely pulls you along it.", 0.50),
    (29, "A long tunnel is steep, so gravity pulls hard.", 0.50),
    (30, "The gentle pull and the short distance cancel out.", 0.50),
    (31, "Same time, every time.", 0.50),
    (32, "So next time you're stuck in traffic for two hours, remember.", 0.50),
    (33, "The other side of the planet is only forty minutes away.", 0.60),
]

def main(target_sr=48000):
    trimmed_audios = []
    
    print("Decoding, normalizing, and trimming lines...")
    for idx, text, pause in LINES:
        mp3_path = os.path.join(LINES_DIR, f"line_{idx:02d}.mp3")
        wav_path = os.path.join(LINES_DIR, f"norm_line_{idx:02d}.wav")
        
        cmd = [
            "ffmpeg", "-y", "-i", mp3_path,
            "-ar", str(target_sr), "-ac", "2", wav_path
        ]
        subprocess.run(cmd, capture_output=True, check=True)
        
        with wave.open(wav_path, "rb") as w:
            n_frames = w.getnframes()
            data = np.frombuffer(w.readframes(n_frames), dtype=np.int16).reshape(-1, 2)
            
            # Trim quiet edges (< 1% peak)
            energy = np.abs(data).max(axis=1)
            thresh = int(32767 * 0.01)
            nonzero = np.where(energy > thresh)[0]
            if len(nonzero) > 0:
                first = max(0, nonzero[0] - int(0.03 * target_sr))
                last = min(len(data), nonzero[-1] + int(0.04 * target_sr))
                trimmed_data = data[first:last]
            else:
                trimmed_data = data
                
            trimmed_audios.append((idx, text, trimmed_data, pause))
            print(f"Line {idx:02d}: {len(trimmed_data)/target_sr:.2f}s trimmed")
            
    # Assemble master voice track
    all_parts = []
    word_records = []
    cursor_time = 0.0
    line_timings = []
    
    for idx, text, audio_data, pause in trimmed_audios:
        line_start = cursor_time
        line_dur = len(audio_data) / target_sr
        line_end = line_start + line_dur
        all_parts.append(audio_data)
        
        # Check if WordBoundary json exists from edge_tts
        json_path = os.path.join(LINES_DIR, f"line_{idx:02d}.json")
        has_wb = False
        if os.path.exists(json_path):
            with open(json_path, "r", encoding="utf-8") as f:
                wb_cues = json.load(f)
            if wb_cues and len(wb_cues) > 0:
                has_wb = True
                first_wb = wb_cues[0]["start"]
                for cue in wb_cues:
                    w = cue["word"]
                    ws = line_start + (cue["start"] - first_wb)
                    we = line_start + (cue["end"] - first_wb)
                    word_records.append({
                        "w": w,
                        "s": round(ws, 3),
                        "e": round(we, 3),
                        "line": idx
                    })
                    
        if not has_wb:
            # Weighted distribution fallback
            words = text.split()
            weights = [max(1, len(re.sub(r'[^a-zA-Z0-9]', '', w))) for w in words]
            total_w = sum(weights)
            t_cur = line_start
            for w, wt in zip(words, weights):
                w_dur = (wt / total_w) * line_dur
                word_records.append({
                    "w": w,
                    "s": round(t_cur, 3),
                    "e": round(t_cur + w_dur, 3),
                    "line": idx
                })
                t_cur += w_dur
                
        line_timings.append({
            "line": idx,
            "text": text,
            "start": round(line_start, 3),
            "end": round(line_end, 3),
            "pause": pause
        })
        
        cursor_time = line_end
        # Insert pause
        if pause > 0:
            n_sil = int(pause * target_sr)
            sil = np.zeros((n_sil, 2), dtype=np.int16)
            all_parts.append(sil)
            cursor_time += pause

    master_audio = np.concatenate(all_parts, axis=0)
    total_dur = len(master_audio) / target_sr
    print(f"\nMaster voice track assembled: {total_dur:.2f} seconds ({len(master_audio)} samples)")
    
    # Write WAV files
    out_dirs = [
        OUT_DIR,
        os.path.join(ROOT, "public", "gravity"),
        os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "gravity"),
    ]
    for d in out_dirs:
        os.makedirs(d, exist_ok=True)
        wav_out = os.path.join(d, "voice.wav")
        with wave.open(wav_out, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(target_sr)
            w.writeframes(master_audio.tobytes())
        print(f"Written: {wav_out}")
        
    # Write words.json
    words_data = {
        "words": word_records,
        "lines": line_timings,
        "total_duration": round(total_dur, 3)
    }
    for d in [
        OUT_DIR,
        os.path.join(ROOT, "public", "audio"),
        os.path.join(ROOT, "public", "gravity"),
        os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "gravity")
    ]:
        os.makedirs(d, exist_ok=True)
        jp = os.path.join(d, "gravity_words.json" if "audio" in d else "words.json")
        with open(jp, "w", encoding="utf-8") as f:
            json.dump(words_data, f, indent=2)
            
    # Generate timeline.ts
    video_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "08_gravity")
    os.makedirs(video_dir, exist_ok=True)
    timeline_ts = os.path.join(video_dir, "timeline.ts")
    
    words_tuples = [(rec["w"], rec["s"], rec["e"]) for rec in word_records]
    total_frames = int(np.ceil(total_dur * 30)) + 30 # add 1s trailing hold
    
    with open(timeline_ts, "w", encoding="utf-8") as f:
        f.write(f"// GENERATED by assemble_gravity_voice.py from edge-tts Christopher voice\n")
        f.write(f"export const FPS = 30;\n")
        f.write(f"export const TOTAL = {total_frames};\n")
        f.write(f"export const WORDS: [string, number, number][] = {json.dumps(words_tuples)};\n")
        f.write(f"export const END_REAL = {total_dur:.3f};\n")
        f.write(f"export const VOICE_END = {total_dur:.3f};\n")
        f.write(f"export const warp = (t: number) => t;\n")
        f.write(f"\n// Word timing helper: W(shot_idx, word_idx)\n")
        f.write(f"export const LINES = {json.dumps(line_timings, indent=2)};\n")
        f.write(f"export const CAPS = WORDS.map(([w, s, e]) => [w.toUpperCase(), s, e] as [string, number, number]);\n")
        
    print(f"Written: {timeline_ts}")
    print("Voice assembly completed successfully!")

if __name__ == "__main__":
    main()
