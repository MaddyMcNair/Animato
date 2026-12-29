import os
import sys
import json
import re
import wave
import asyncio
import subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_NAME = "en-GB-RyanNeural"  # Clear, crisp, narrative voice
OUT_DIR = os.path.join(ROOT, "voice", "salamis")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

# 16 Lines matching "One Sentence = One Distinct Scene"
# Pacing: moderate rate (+18% to +20%), 0.5s pause between sentences
LINES = [
    (1, "A Greek admiral secretly told the Persian king the best way to attack.", 0.50, "+18%"),
    (2, "You see, it's 480 BC, and Persia's navy is far bigger than Greece's.", 0.50, "+20%"),
    (3, "The Greek fleet is crammed into a narrow strait, and its captains are passionately arguing about who gets to run away first.", 0.50, "+18%"),
    (4, "So the admiral sends a servant to the Persian camp with a message.", 0.50, "+18%"),
    (5, "The Greeks are panicking and about to sneak off.", 0.45, "+18%"),
    (6, "Block the exits tonight, and you'll catch them all.", 0.55, "+18%"),
    (7, "The king laughs. His enemies are scared, divided, and about to slip away. Easy win.", 0.55, "+18%"),
    (8, "That night, his fleet rows out in secret and seals every exit.", 0.50, "+18%"),
    (9, "The next morning, he has a golden throne carried up a mountain above the strait, basically VIP seating for his victory.", 0.50, "+18%"),
    (10, "His scribes are ready to write down the names of his bravest captains. They brought a very long scroll.", 0.50, "+18%"),
    (11, "But the Greek ships don't run. At dawn, they row out to meet him.", 0.50, "+18%"),
    (12, "The huge Persian fleet pours into the strait, and the ships jam together—an instant ancient traffic jam, too tight to turn.", 0.50, "+18%"),
    (13, "The ones at the back keep pushing forward. The Greeks ram them one at a time.", 0.50, "+18%"),
    (14, "The king jumps up from his throne as his fleet falls apart.", 0.55, "+18%"),
    (15, "You see, the Greeks were never panicking.", 0.50, "+18%"),
    (16, "Numbers only matter if you have room to use them, and the admiral had picked the one place where Persia's numbers were useless.", 0.55, "+18%"),
    (17, "The king thought he was trapping the Greeks. Instead, he parked his own fleet straight into a bottle.", 0.80, "+15%"),
]

SHOT_TAGS = [
    "hook", "persia_fleet", "council_panic", "messenger", "panicking", "block_exits",
    "king_laughs", "night_blockade", "mountain_throne", "scribes", "greek_advance",
    "traffic_jam", "ramming_strike", "king_despair", "never_panicking", "numbers_lesson",
    "punchline"
]

async def generate_line_async(idx, text, rate):
    import edge_tts
    raw_mp3 = os.path.join(LINES_DIR, f"raw_line_{idx:02d}.mp3")
    print(f"Generating line {idx:02d} (rate={rate}): {text[:45]}...")
    comm = edge_tts.Communicate(text, VOICE_NAME, rate=rate)
    await comm.save(raw_mp3)
    return raw_mp3

async def generate_all_lines():
    print(f"[Edge TTS] Generating {len(LINES)} lines for Battle of Salamis story using voice '{VOICE_NAME}'...")
    raw_files = []
    for idx, text, pause, rate in LINES:
        raw_mp3 = await generate_line_async(idx, text, rate)
        raw_files.append((idx, text, raw_mp3, pause))
    return raw_files

def trim_and_convert(raw_files, target_sr=48000):
    trimmed_audios = []
    for idx, text, raw_path, pause in raw_files:
        norm_path = os.path.join(LINES_DIR, f"norm_line_{idx:02d}.wav")
        cmd = [
            "ffmpeg", "-y", "-i", raw_path,
            "-ar", str(target_sr), "-ac", "2", norm_path
        ]
        subprocess.run(cmd, capture_output=True, check=True)
        
        with wave.open(norm_path, "rb") as w:
            n_frames = w.getnframes()
            data = np.frombuffer(w.readframes(n_frames), dtype=np.int16).reshape(-1, 2)
            
            energy = np.abs(data).max(axis=1)
            thresh = int(32767 * 0.01)
            nonzero = np.where(energy > thresh)[0]
            if len(nonzero) > 0:
                first = max(0, nonzero[0] - int(0.04 * target_sr))
                last = min(len(data), nonzero[-1] + int(0.06 * target_sr))
                trimmed_data = data[first:last]
            else:
                trimmed_data = data

            trimmed_audios.append((idx, text, trimmed_data, pause))
    return trimmed_audios

def assemble_and_sync(trimmed_audios, target_sr=48000):
    out_voice_path = os.path.join(OUT_DIR, "voice.wav")
    words_json_path = os.path.join(OUT_DIR, "words.json")
    
    pub_audio_dir = os.path.join(ROOT, "public", "audio")
    os.makedirs(pub_audio_dir, exist_ok=True)
    pub_voice_path = os.path.join(pub_audio_dir, "salamis_voice.wav")
    pub_words_path = os.path.join(pub_audio_dir, "salamis_words.json")

    kit_public_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "salamis")
    os.makedirs(kit_public_dir, exist_ok=True)
    kit_voice_path = os.path.join(kit_public_dir, "voice.wav")
    kit_words_path = os.path.join(kit_public_dir, "words.json")

    all_audio_parts = []
    word_records = []
    cursor_time = 0.0
    line_timings = []

    for (idx, text, audio_data, pause), tag in zip(trimmed_audios, SHOT_TAGS):
        line_start = cursor_time
        line_dur = len(audio_data) / target_sr
        line_end = line_start + line_dur
        all_audio_parts.append(audio_data)

        # Word timings via weighted character distribution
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
            "tag": tag,
            "text": text,
            "start": round(line_start, 3),
            "end": round(line_end, 3),
            "dur": round(line_dur, 3),
            "pause": pause
        })

        cursor_time = line_end

        if pause > 0:
            pause_samples = int(pause * target_sr)
            silence = np.zeros((pause_samples, 2), dtype=np.int16)
            all_audio_parts.append(silence)
            cursor_time += pause

    final_audio = np.concatenate(all_audio_parts, axis=0)
    total_dur = len(final_audio) / target_sr

    print(f"\n[Done] Total Assembled Audio: {total_dur:.2f}s ({len(final_audio)} samples @ {target_sr}Hz)")
    print(f"Total Words Aligned: {len(word_records)}")

    # Write files
    for p in [out_voice_path, pub_voice_path, kit_voice_path]:
        with wave.open(p, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(target_sr)
            w.writeframes(final_audio.tobytes())

    for p in [words_json_path, pub_words_path, kit_words_path]:
        with open(p, "w", encoding="utf-8") as f:
            json.dump(word_records, f, indent=2)

    with open(os.path.join(OUT_DIR, "line_timings.json"), "w", encoding="utf-8") as f:
        json.dump(line_timings, f, indent=2)

    # Write script.txt with shot tags
    script_txt = os.path.join(OUT_DIR, "script.txt")
    with open(script_txt, "w", encoding="utf-8") as f:
        for t, (_, text, _, _) in zip(SHOT_TAGS, LINES):
            f.write(f"[{t}] {text}\n")

    print(f"Saved to:\n  - {out_voice_path}\n  - {pub_voice_path}\n  - {kit_voice_path}\n  - {script_txt}")
    return total_dur, line_timings

def main():
    raw_files = asyncio.run(generate_all_lines())
    trimmed = trim_and_convert(raw_files)
    total_dur, timings = assemble_and_sync(trimmed)
    print("\nLine Timings:")
    for t in timings:
        print(f"  Line {t['line']:02d} [{t['tag']}] [{t['start']:5.2f}s - {t['end']:5.2f}s]: {t['text'][:50]}...")

if __name__ == "__main__":
    main()
