import os
import sys
import json
import re
import wave
import subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "voice", "gravity")
LINES_DIR = os.path.join(OUT_DIR, "lines_emotional")

LINES = [
    (1, "You could cross the entire planet in thirty-eight minutes, without an engine.", 0.45),
    (2, "Imagine you dig a hole straight through the center of the Earth.", 0.45),
    (3, "Twelve thousand kilometers.", 0.45),
    (4, "Let's ignore the molten rock, and pretend you pumped out all the air.", 0.45),
    (5, "We're being nice.", 0.50),
    (6, "Now you jump in.", 0.45),
    (7, "At first, you just fall.", 0.45),
    (8, "And every second, you go faster.", 0.45),
    (9, "About twenty minutes in, you're doing twenty-eight thousand kilometers per hour.", 0.45),
    (10, "That's twenty-three times the speed of sound.", 0.45),
    (11, "And you're not even in a rocket.", 0.45),
    (12, "Then you pass the center, and the Earth's gravity starts pulling you back.", 0.45),
    (13, "You slow down.", 0.40),
    (14, "And down.", 0.45),
    (15, "And right when you reach the other side, you stop.", 0.45),
    (16, "Perfect. Zero speed.", 0.45),
    (17, "You hover there for one second, and then you start falling back in.", 0.45),
    (18, "So grab the edge.", 0.35),
    (19, "Fast.", 0.45),
    (20, "Unless you want to do the whole thing again.", 0.35),
    (21, "Forever.", 0.50),
    (22, "And if you dug this from India, you'd pop out in the middle of the Pacific Ocean.", 0.45),
    (23, "Enjoy your swim.", 0.50),
    (24, "Now here's the weird part.", 0.45),
    (25, "You'd think a shorter tunnel would be faster.", 0.45),
    (26, "It's not.", 0.45),
    (27, "A tunnel to the next town takes about forty minutes too.", 0.45),
    (28, "You see, a short tunnel is almost flat, so gravity barely pulls you along it.", 0.45),
    (29, "A long tunnel is steep, so gravity pulls hard.", 0.45),
    (30, "The gentle pull and the short distance cancel out.", 0.45),
    (31, "Same time, every time.", 0.50),
    (32, "So next time you're stuck in traffic for two hours, remember.", 0.45),
    (33, "The other side of the planet is only forty minutes away.", 0.60),
]

SHOT_NAMES = [
    "cross_planet",
    "dig_hole",
    "twelve_thousand",
    "ignore_molten",
    "being_nice",
    "jump_in",
    "just_fall",
    "go_faster",
    "twenty_minutes",
    "mach_23",
    "not_in_rocket",
    "pass_center",
    "slow_down",
    "and_down",
    "reach_other_side",
    "zero_speed",
    "hover_second",
    "grab_edge",
    "fast",
    "do_again",
    "forever",
    "pacific_ocean",
    "enjoy_swim",
    "weird_part",
    "shorter_tunnel",
    "its_not",
    "next_town",
    "tunnel_flat",
    "tunnel_steep",
    "cancel_out",
    "same_time",
    "traffic_jam",
    "forty_minutes",
]

def main(target_sr=48000):
    trimmed_audios = []
    
    print("Decoding, normalizing, and trimming lines from lines_emotional...")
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
                first = max(0, nonzero[0] - int(0.02 * target_sr))
                last = min(len(data), nonzero[-1] + int(0.03 * target_sr))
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
    shot_starts = {}
    shot_reals = {}
    
    for (idx, text, audio_data, pause), shot_name in zip(trimmed_audios, SHOT_NAMES):
        line_start = cursor_time
        line_dur = len(audio_data) / target_sr
        line_end = line_start + line_dur
        all_parts.append(audio_data)
        
        shot_starts[shot_name] = int(round(line_start * 30))
        shot_reals[shot_name] = round(line_start, 3)
        
        # Word breakdown with weighted duration based on syllable/letter length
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
    print(f"\nMaster emotional GuyNeural voice track assembled: {total_dur:.2f} seconds ({len(master_audio)} samples)")
    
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
    
    # Compute chunked CAPS for kinetic typography (2-3 words per chunk)
    caps_chunks = []
    i = 0
    while i < len(words_tuples):
        chunk_len = min(3, len(words_tuples) - i)
        caps_chunks.append([i, i + chunk_len - 1])
        i += chunk_len

    with open(timeline_ts, "w", encoding="utf-8") as f:
        f.write(f"// GENERATED timeline for 08_gravity (38 Minutes) with emotional GuyNeural voice\n")
        f.write(f"export const FPS = 30;\n")
        f.write(f"export const OLD_TOTAL = {total_frames};\n")
        f.write(f"export const TOTAL = {total_frames};\n")
        f.write(f"export const WORDS: [string, number, number][] = {json.dumps(words_tuples)};\n")
        f.write(f"export const WORDS_REAL = WORDS;\n")
        f.write(f"export const CAPS: [number, number][] = {json.dumps(caps_chunks)};\n")
        f.write(f"export const SHOT_START: Record<string, number> = {json.dumps(shot_starts, indent=2)};\n")
        f.write(f"export const SHOT_REAL: Record<string, number> = {json.dumps(shot_reals, indent=2)};\n")
        f.write(f"export const END_REAL = {total_dur:.3f};\n")
        f.write(f"export const VOICE_END = {total_dur:.3f};\n")
        f.write(f"export const WARP: [number, number][] = [[0, 0], [{total_dur:.3f}, {total_dur:.3f}]];\n")
        f.write(f"export const warp = (t: number) => t;\n")
        f.write(f"\nexport const LINES = {json.dumps(line_timings, indent=2)};\n")
        
    print(f"Written: {timeline_ts}")
    print("Voice assembly completed successfully!")

if __name__ == "__main__":
    main()
