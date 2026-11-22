import os
import sys
import json
import re
import asyncio
import subprocess
import numpy as np
import wave
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "voice", "speedy")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)
VOICE_NAME = "en-US-GuyNeural"
TARGET_SR = 48000

# 21 Exact Script Lines with custom rate and pauses
# Universal Rules:
# - Line 1 slightly slower so hook is easy to follow (+5% vs +10%)
# - Pauses: 0.15 - 0.20s between sentences
# - Line 12: hold beat for 1.5s while chair squeaks
# - Line 20 to 21: 0.5s dramatic pause right before final reveal
# - Line 21: 1.0s hold at end
LINES = [
    (1, "He streamed to ten people from a bedroom he shared with his uncle.", "+12%", 0.18),
    (2, "You see, he's just a kid from Cincinnati, Ohio, and everyone calls him Speedy.", "+28%", 0.16),
    (3, "Because he's fast, and he's always running away from dogs.", "+28%", 0.16),
    (4, "At eleven, he makes a YouTube channel.", "+28%", 0.16),
    (5, "Then he starts streaming video games, day after day.", "+28%", 0.16),
    (6, "Almost nobody watches.", "+18%", 0.20),
    (7, "Then one clip of him losing it over a game gets reposted by a huge page.", "+28%", 0.16),
    (8, "And the comments turn nasty.", "+18%", 0.18),
    (9, "Things get tense at home, so he moves to his dad's place in Detroit.", "+28%", 0.18),
    (10, "New city. New bedroom. He shares it with his uncle, and streams with a PlayStation camera.", "+28%", 0.18),
    (11, "By then, he averages about ten viewers.", "+28%", 0.18),
    (12, "Ten.", "+0%", 1.45), # Freeze counter and hold beat for 1.5s
    (13, "You see, a stream lasts four hours. Nobody shares four hours. But everybody shares fifteen seconds.", "+28%", 0.18),
    (14, "So strangers start posting his loudest moments, and the clips travel everywhere, like trailers for a movie nobody has heard of.", "+28%", 0.18),
    (15, "One spring, he goes from a hundred thousand subscribers to a million in two months.", "+28%", 0.16),
    (16, "A year later, ten million.", "+18%", 0.18),
    (17, "Then he meets his hero, Cristiano Ronaldo.", "+28%", 0.18),
    (18, "Then he starts traveling the world, streaming live from one country after another.", "+28%", 0.16),
    (19, "In Indonesia, one stream hits a million people watching at once, a first for an English-speaking streamer.", "+28%", 0.18),
    (20, "Then, on his twenty-first birthday, in Nigeria, he passes fifty million subscribers.", "+28%", 0.50), # 0.5s pause before reveal
    (21, "The boy with ten viewers just hit fifty million.", "+18%", 1.00), # 1.0s hold at end
]

async def generate_single_line(idx, text, rate, pause):
    mp3_path = os.path.join(LINES_DIR, f"line_{idx:02d}.mp3")
    wav_path = os.path.join(LINES_DIR, f"line_{idx:02d}.wav")
    
    comm = edge_tts.Communicate(text, VOICE_NAME, rate=rate, pitch="+0Hz", boundary="WordBoundary")
    words = []
    with open(mp3_path, "wb") as f_out:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f_out.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "w": chunk["text"],
                    "offset": chunk["offset"] / 1e7,
                    "dur": chunk["duration"] / 1e7
                })

    # Convert to 48kHz stereo WAV
    cmd = [
        "ffmpeg", "-y", "-i", mp3_path,
        "-ar", str(TARGET_SR), "-ac", "2", "-c:a", "pcm_s16le",
        wav_path
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    # Read back wave
    with wave.open(wav_path, "rb") as w:
        n_frames = w.getnframes()
        data = np.frombuffer(w.readframes(n_frames), dtype=np.int16).reshape(-1, 2)
    
    # Trim to exact spoken word boundary + 50ms decay (stripping edge_tts padding)
    if words:
        spoken_end = words[-1]["offset"] + words[-1]["dur"] + 0.05
        max_samples = min(len(data), int(spoken_end * TARGET_SR))
        data = data[:max_samples]

    dur = len(data) / TARGET_SR
    return idx, text, data, words, dur, pause

async def generate_all():
    tasks = [generate_single_line(idx, text, rate, pause) for idx, text, rate, pause in LINES]
    results = await asyncio.gather(*tasks)
    results.sort(key=lambda x: x[0])
    return results

def assemble(results):
    all_audio = []
    all_words = []
    line_timings = []
    cursor_time = 0.0

    for idx, text, data, raw_words, dur, pause in results:
        line_start = cursor_time
        line_end = line_start + dur
        all_audio.append(data)

        # Word timing normalization: map raw_words offsets proportionally to the trimmed line duration
        if raw_words:
            raw_start = raw_words[0]["offset"]
            raw_end = raw_words[-1]["offset"] + raw_words[-1]["dur"]
            raw_span = max(0.01, raw_end - raw_start)
            
            for rw in raw_words:
                rel_s = (rw["offset"] - raw_start) / raw_span
                rel_e = (rw["offset"] + rw["dur"] - raw_start) / raw_span
                all_words.append({
                    "w": rw["w"],
                    "s": round(line_start + rel_s * dur, 3),
                    "e": round(line_start + rel_e * dur, 3)
                })
        else:
            # Fallback character weighting if words list empty
            words = text.split()
            weights = [max(1, len(re.sub(r'[^a-zA-Z0-9]', '', w))) for w in words]
            tot = sum(weights)
            tc = line_start
            for w, wt in zip(words, weights):
                wd = (wt / tot) * dur
                all_words.append({
                    "w": w,
                    "s": round(tc, 3),
                    "e": round(tc + wd, 3)
                })
                tc += wd

        line_timings.append({
            "line": idx,
            "text": text,
            "start": round(line_start, 3),
            "end": round(line_end, 3),
            "dur": round(dur, 3),
            "pause": pause
        })

        cursor_time = line_end

        # Append silence pause
        if pause > 0:
            pause_samples = int(pause * TARGET_SR)
            silence = np.zeros((pause_samples, 2), dtype=np.int16)
            all_audio.append(silence)
            cursor_time += pause

    final_audio = np.concatenate(all_audio, axis=0)
    total_dur = len(final_audio) / TARGET_SR
    total_frames = int(round(total_dur * 30))

    out_voice = os.path.join(OUT_DIR, "voice.wav")
    out_words = os.path.join(OUT_DIR, "words.json")
    out_timings = os.path.join(OUT_DIR, "line_timings.json")
    pub_voice = os.path.join(ROOT, "public", "audio", "speedy_voice.wav")
    pub_words = os.path.join(ROOT, "public", "audio", "speedy_words.json")

    with wave.open(out_voice, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(TARGET_SR)
        w.writeframes(final_audio.tobytes())

    with open(out_words, "w", encoding="utf-8") as f:
        json.dump(all_words, f, indent=2)

    with open(out_timings, "w", encoding="utf-8") as f:
        json.dump(line_timings, f, indent=2)

    with wave.open(pub_voice, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(TARGET_SR)
        w.writeframes(final_audio.tobytes())

    with open(pub_words, "w", encoding="utf-8") as f:
        json.dump(all_words, f, indent=2)

    print(f"\n[DONE] Speedy Voice Track Generated:")
    print(f"Total Duration: {total_dur:.2f}s ({total_frames} frames @ 30fps)")
    print(f"Spoken Words: {len(all_words)}")
    print(f"Effective Speaking Rate: {len(all_words) / (total_dur - sum(p for _,_,_,p in LINES)):.2f} words/sec")
    print(f"Files saved to {out_voice} and {pub_voice}\n")

    return total_dur, total_frames, line_timings

if __name__ == "__main__":
    results = asyncio.run(generate_all())
    dur, frames, timings = assemble(results)
    for t in timings:
        print(f"Line {t['line']:02d} [{t['start']:6.2f}s - {t['end']:6.2f}s] (dur {t['dur']:4.2f}s, pause {t['pause']:4.2f}s): {t['text'][:42]}...")
