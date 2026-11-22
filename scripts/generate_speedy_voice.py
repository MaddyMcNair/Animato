import os
import sys
import json
import re
import wave
import subprocess
import numpy as np
from google import genai
from google.genai import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API_KEY = "AQ.Ab8RN6IRToPftO-gYuD-VTmunOSrJrF6O3DQEkk1SoAhjPZwTQ"
VOICE_NAME = "Puck"
OUT_DIR = os.path.join(ROOT, "voice", "speedy")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

LINES = [
    (1, "He streamed to ten people from a bedroom he shared with his uncle.", 0.20),
    (2, "You see, he's just a kid from Cincinnati, Ohio, and everyone calls him Speedy.", 0.18),
    (3, "Because he's fast, and he's always running away from dogs.", 0.18),
    (4, "At eleven, he makes a YouTube channel.", 0.18),
    (5, "Then he starts streaming video games, day after day.", 0.18),
    (6, "Almost nobody watches.", 0.22),
    (7, "Then one clip of him losing it over a game gets reposted by a huge page.", 0.18),
    (8, "And the comments turn nasty.", 0.20),
    (9, "Things get tense at home, so he moves to his dad's place in Detroit.", 0.20),
    (10, "New city. New bedroom. He shares it with his uncle, and streams with a PlayStation camera.", 0.20),
    (11, "By then, he averages about ten viewers.", 0.18),
    (12, "Ten.", 1.40), # Hold beat for 1.5s while chair squeaks
    (13, "You see, a stream lasts four hours. Nobody shares four hours. But everybody shares fifteen seconds.", 0.20),
    (14, "So strangers start posting his loudest moments, and the clips travel everywhere, like trailers for a movie nobody has heard of.", 0.20),
    (15, "One spring, he goes from a hundred thousand subscribers to a million in two months.", 0.18),
    (16, "A year later, ten million.", 0.22),
    (17, "Then he meets his hero, Cristiano Ronaldo.", 0.20),
    (18, "Then he starts traveling the world, streaming live from one country after another.", 0.18),
    (19, "In Indonesia, one stream hits a million people watching at once, a first for an English-speaking streamer.", 0.20),
    (20, "Then, on his twenty-first birthday, in Nigeria, he passes fifty million subscribers.", 0.50), # 0.5s dramatic pause right before final reveal
    (21, "The boy with ten viewers just hit fifty million.", 1.00), # 1s hold at the end
]

client = genai.Client(api_key=API_KEY)
config = types.GenerateContentConfig(
    response_modalities=["AUDIO"],
    speech_config={
        "voice_config": {
            "prebuilt_voice_config": {
                "voice_name": VOICE_NAME
            }
        }
    }
)

def generate_lines():
    print(f"[Gemini TTS] Generating 21 lines using voice '{VOICE_NAME}'...")
    raw_files = []
    for idx, text, pause in LINES:
        raw_path = os.path.join(LINES_DIR, f"raw_line_{idx:02d}.wav")
        if not os.path.exists(raw_path) or os.path.getsize(raw_path) < 1000:
            print(f"Generating line {idx:02d}: {text[:45]}...")
            resp = client.models.generate_content(
                model="gemini-3.8-flash-tts",
                contents=text,
                config=config
            )
            raw_data = resp.candidates[0].content.parts[0].inline_data.data
            with open(raw_path, "wb") as f:
                f.write(raw_data)
        raw_files.append((idx, text, raw_path, pause))
    return raw_files

def trim_and_convert(raw_files, target_sr=48000):
    trimmed_audios = []
    for idx, text, raw_path, pause in raw_files:
        norm_path = os.path.join(LINES_DIR, f"norm_line_{idx:02d}.wav")
        # Use ffmpeg to convert to 48kHz stereo and trim silence
        cmd = [
            "ffmpeg", "-y", "-i", raw_path,
            "-af", "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-40dB:stop_periods=1:stop_duration=0.04:stop_threshold=-40dB",
            "-ar", str(target_sr), "-ac", "2", norm_path
        ]
        subprocess.run(cmd, capture_output=True, check=True)
        
        # Read wav data
        with wave.open(norm_path, "rb") as w:
            n_frames = w.getnframes()
            data = np.frombuffer(w.readframes(n_frames), dtype=np.int16)
            data = data.reshape(-1, 2)
            trimmed_audios.append((idx, text, data, pause))
    return trimmed_audios

def assemble_and_sync(trimmed_audios, target_sr=48000):
    out_voice_path = os.path.join(OUT_DIR, "voice.wav")
    words_json_path = os.path.join(OUT_DIR, "words.json")
    pub_audio_dir = os.path.join(ROOT, "public", "audio")
    os.makedirs(pub_audio_dir, exist_ok=True)
    pub_voice_path = os.path.join(pub_audio_dir, "speedy_voice.wav")
    pub_words_path = os.path.join(pub_audio_dir, "speedy_words.json")

    all_audio_parts = []
    word_records = []
    cursor_time = 0.0
    line_timings = []

    for idx, text, audio_data, pause in trimmed_audios:
        line_start = cursor_time
        line_dur = len(audio_data) / target_sr
        line_end = line_start + line_dur
        all_audio_parts.append(audio_data)

        # Words distribution
        words = text.split()
        weights = [max(1, len(re.sub(r'[^a-zA-Z0-9]', '', w))) for w in words]
        total_w = sum(weights)

        t_cur = line_start
        for w, wt in zip(words, weights):
            w_dur = (wt / total_w) * line_dur
            word_records.append({
                "w": w,
                "s": round(t_cur, 3),
                "e": round(t_cur + w_dur, 3)
            })
            t_cur += w_dur

        line_timings.append({
            "line": idx,
            "text": text,
            "start": round(line_start, 3),
            "end": round(line_end, 3),
            "dur": round(line_dur, 3),
            "pause": pause
        })

        cursor_time = line_end

        # Append silence for pause
        if pause > 0:
            pause_samples = int(pause * target_sr)
            silence = np.zeros((pause_samples, 2), dtype=np.int16)
            all_audio_parts.append(silence)
            cursor_time += pause

    final_audio = np.concatenate(all_audio_parts, axis=0)
    total_dur = len(final_audio) / target_sr

    print(f"Total Assembled Audio Duration: {total_dur:.2f}s ({len(final_audio)} frames @ {target_sr}Hz)")
    print(f"Total Words Aligned: {len(word_records)}")

    # Write voice.wav
    with wave.open(out_voice_path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(target_sr)
        w.writeframes(final_audio.tobytes())

    # Write words.json
    with open(words_json_path, "w", encoding="utf-8") as f:
        json.dump(word_records, f, indent=2)

    with open(os.path.join(OUT_DIR, "line_timings.json"), "w", encoding="utf-8") as f:
        json.dump(line_timings, f, indent=2)

    # Copy to public/audio/
    with wave.open(pub_voice_path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(target_sr)
        w.writeframes(final_audio.tobytes())

    with open(pub_words_path, "w", encoding="utf-8") as f:
        json.dump(word_records, f, indent=2)

    print(f"Voice files written to:")
    print(f" - {out_voice_path}")
    print(f" - {words_json_path}")
    print(f" - {pub_voice_path}")
    print(f" - {pub_words_path}")

    return total_dur, line_timings

if __name__ == "__main__":
    raws = generate_lines()
    trimmed = trim_and_convert(raws)
    total_dur, timings = assemble_and_sync(trimmed)
    for t in timings:
        print(f"Line {t['line']:02d} [{t['start']:6.2f}s - {t['end']:6.2f}s] ({t['dur']:4.2f}s): {t['text'][:40]}...")
