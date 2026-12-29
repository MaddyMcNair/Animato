import os
import sys
import json
import re
import wave
import asyncio
import subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_NAME = "en-GB-RyanNeural"  # British narrator
OUT_DIR = os.path.join(ROOT, "voice", "eiffel")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

# 12 Lines matching "One Sentence = One Distinct Scene"
# Pacing: moderate rate (+18% to +22%), 0.5s pause between sentences
LINES = [
    (1, "A master con artist once convinced a wealthy Parisian businessman to buy the Eiffel Tower for scrap metal, and then fled the country with a suitcase of cash.", 0.50, "+20%"),
    (2, "In 1925, the Eiffel Tower was rusting, furiously expensive to maintain, and many Parisians wanted it torn down.", 0.50, "+18%"),
    (3, "Posing as a high-ranking government official, Victor Lustig booked a luxury hotel suite and invited Paris's top scrap dealers to a secret meeting.", 0.50, "+20%"),
    (4, "He whispered that the city had quietly decided to demolish the monument, but needed to sell the seven thousand tons of iron in total secrecy.", 0.50, "+20%"),
    (5, "One insecure dealer named André Poisson desperately wanted the prestige, and offered twenty thousand dollars for the salvage rights.", 0.55, "+18%"),
    (6, "When Poisson began to smell a rat, Lustig casually complained about his low bureaucrat salary, hinting that he needed an under-the-table bribe.", 0.50, "+20%"),
    (7, "Ironically, asking for a bribe convinced Poisson that Lustig was a genuine French politician, so he paid the extra cash on the spot.", 0.55, "+18%"),
    (8, "Lustig stuffed fifty thousand dollars into a leather suitcase and immediately boarded the midnight express train to Vienna.", 0.50, "+20%"),
    (9, "When Poisson showed up with his trucks to begin dismantling the tower, real city workers laughed him right off the Champ de Mars.", 0.55, "+18%"),
    (10, "Humiliated beyond belief, Poisson was so terrified of looking like an idiot that he never told the police.", 0.60, "+15%"),
    (11, "Reading the Austrian newspapers, Lustig realized no crime was ever reported... so six months later, he returned to Paris.", 0.60, "+15%"),
    (12, "And sold the Eiffel Tower all over again to a second victim for another suitcase of cash.", 0.80, "+15%"),
]

async def generate_line_async(idx, text, rate):
    import edge_tts
    raw_mp3 = os.path.join(LINES_DIR, f"raw_line_{idx:02d}.mp3")
    print(f"Generating line {idx:02d} (rate={rate}): {text[:45]}...")
    comm = edge_tts.Communicate(text, VOICE_NAME, rate=rate)
    await comm.save(raw_mp3)
    return raw_mp3

async def generate_all_lines():
    print(f"[Edge TTS] Generating 12 lines for Eiffel Tower story using voice '{VOICE_NAME}'...")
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
    pub_voice_path = os.path.join(pub_audio_dir, "eiffel_voice.wav")
    pub_words_path = os.path.join(pub_audio_dir, "eiffel_words.json")

    kit_public_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "eiffel")
    os.makedirs(kit_public_dir, exist_ok=True)
    kit_voice_path = os.path.join(kit_public_dir, "voice.wav")
    kit_words_path = os.path.join(kit_public_dir, "words.json")

    all_audio_parts = []
    word_records = []
    cursor_time = 0.0
    line_timings = []

    for idx, text, audio_data, pause in trimmed_audios:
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
    tags = [
        "hook", "rust", "hotel", "demolish", "poisson",
        "bribe_ask", "bribe_pay", "escape", "laugh", "shame", "return", "punchline"
    ]
    with open(script_txt, "w", encoding="utf-8") as f:
        for t, (_, text, _, _) in zip(tags, LINES):
            f.write(f"[{t}] {text}\n")

    print(f"Saved to:\n  - {out_voice_path}\n  - {pub_voice_path}\n  - {kit_voice_path}\n  - {script_txt}")
    return total_dur, line_timings

def main():
    raw_files = asyncio.run(generate_all_lines())
    trimmed = trim_and_convert(raw_files)
    total_dur, timings = assemble_and_sync(trimmed)
    print("\nLine Timings:")
    for t in timings:
        print(f"  Line {t['line']:02d} [{t['start']:5.2f}s - {t['end']:5.2f}s]: {t['text'][:50]}...")

if __name__ == "__main__":
    main()
