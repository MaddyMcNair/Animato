import os
import sys
import json
import re
import wave
import asyncio
import subprocess
import numpy as np
from scipy import signal
import scipy.io.wavfile as wavfile
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_NAME = "en-GB-RyanNeural"
OUT_DIR = os.path.join(ROOT, "voice", "moonhoax")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

# 14 Exact lines for The Great Moon Hoax of 1835
# Target: ~44-45 seconds total duration. Fast, dry humor, deadpan on lines 10 & 11, slow down on line 14.
LINES = [
    (1, "A newspaper told America there were bat-people on the moon, and America believed it.", 0.35, "+48%"),
    (2, "You see, it's August 1835, and a New York penny paper called The Sun needs readers.", 0.30, "+52%"),
    (3, "So it announces a discovery by a famous astronomer, Sir John Herschel.", 0.20, "+50%"),
    (4, "His new telescope, it claims, is so powerful it can see life on the moon.", 0.40, "+50%"),
    (5, "First, strange lunar landscapes. Then unicorns. Then bat-winged people, and massive temples.", 0.45, "+45%"),
    (6, "Every morning, more people line up to buy the paper.", 0.25, "+50%"),
    (7, "In three days, sales jump from eight thousand to almost fifteen thousand. Other papers copy it.", 0.40, "+52%"),
    (8, "You see, the story names a real astronomer, a journal that closed years ago, and a scientist who never existed.", 0.40, "+52%"),
    (9, "And nobody can check. The real astronomer is thousands of miles away, in South Africa.", 0.45, "+46%"),
    (10, "Doubters travel to the newspaper to see the original. They're told it's still at the printers.", 0.35, "+42%"), # Deadpan
    (11, "There was never an original.", 0.55, "+30%"), # Pure deadpan beat
    (12, "Three weeks later, the paper admits it was all made up. It never formally retracts it.", 0.30, "+50%"),
    (13, "Readers laugh, and sales don't drop.", 0.40, "+45%"),
    (14, "The bat-people only ever lived in one place: the printer's.", 1.10, "+22%"), # Slow down for finale + hold
]

async def generate_line_async(idx, text, rate):
    raw_mp3 = os.path.join(LINES_DIR, f"raw_line_{idx:02d}.mp3")
    print(f"Generating line {idx:02d} (rate={rate}): {text[:45]}...")
    comm = edge_tts.Communicate(text, VOICE_NAME, rate=rate)
    await comm.save(raw_mp3)
    return raw_mp3

async def generate_all_lines():
    print(f"[Edge TTS] Generating 14 lines using British voice '{VOICE_NAME}'...")
    raw_files = []
    for idx, text, pause, rate in LINES:
        raw_mp3 = await generate_line_async(idx, text, rate)
        raw_files.append((idx, text, raw_mp3, pause))
    return raw_files

def trim_and_convert(raw_files, target_sr=48000):
    trimmed_audios = []
    for idx, text, raw_path, pause in raw_files:
        norm_path = os.path.join(LINES_DIR, f"norm_line_{idx:02d}.wav")
        # Convert mp3 to 48kHz stereo wav
        cmd = [
            "ffmpeg", "-y", "-i", raw_path,
            "-ar", str(target_sr), "-ac", "2", norm_path
        ]
        subprocess.run(cmd, capture_output=True, check=True)
        
        # Read wav data and trim leading/trailing silence in numpy
        with wave.open(norm_path, "rb") as w:
            n_frames = w.getnframes()
            data = np.frombuffer(w.readframes(n_frames), dtype=np.int16)
            data = data.reshape(-1, 2)
            
            # Energy envelope
            energy = np.abs(data).max(axis=1)
            thresh = int(32767 * 0.01) # 1% of max volume (-40dB)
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
    pub_voice_path = os.path.join(pub_audio_dir, "moonhoax_voice.wav")
    pub_words_path = os.path.join(pub_audio_dir, "moonhoax_words.json")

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

    print(f"\n==========================================")
    print(f"Total Assembled Audio Duration: {total_dur:.2f}s ({len(final_audio)} frames @ {target_sr}Hz)")
    print(f"Total Remotion Frames @ 30 fps: {int(round(total_dur * 30))}")
    print(f"Total Words Aligned: {len(word_records)}")
    print(f"==========================================\n")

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

    # Mix background music ducked under voiceover
    music_path = os.path.join(ROOT, "audio", "stem_music.wav")
    if os.path.exists(music_path):
        print("Mixing background music ducked under voiceover...")
        sr_m, music_raw = wavfile.read(music_path)
        if music_raw.dtype == np.int32:
            music_f = music_raw.astype(np.float32) / 2147483648.0
        else:
            music_f = music_raw.astype(np.float32) / 32768.0
        if music_f.ndim == 1:
            music_f = np.column_stack([music_f, music_f])

        # Loop music if needed
        needed_len = len(final_audio)
        if len(music_f) < needed_len:
            reps = int(np.ceil(needed_len / len(music_f)))
            music_f = np.tile(music_f, (reps, 1))
        music_f = music_f[:needed_len]

        # Calculate ducking envelope
        v_env = np.abs(final_audio.astype(np.float32) / 32768.0).max(axis=1)
        b_lp, a_lp = signal.butter(2, 4.0 / (target_sr / 2), btype='low')
        smooth_env = signal.filtfilt(b_lp, a_lp, v_env)
        smooth_env = np.clip(smooth_env * 5.0, 0.0, 1.0)

        # Ducking: 0.16 when speaking, 0.35 during pauses
        ducked_music_vol = 0.35 - (smooth_env * 0.19)
        ducked_music = music_f * ducked_music_vol[:, np.newaxis]

        # Mix voice + music
        voice_f = final_audio.astype(np.float32) / 32768.0
        mixed = voice_f * 0.95 + ducked_music
        mixed = np.clip(mixed, -1.0, 1.0)
        mixed_int16 = (mixed * 32767.0).astype(np.int16)

        pub_mix_path = os.path.join(pub_audio_dir, "moonhoax_mix.wav")
        with wave.open(pub_mix_path, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(target_sr)
            w.writeframes(mixed_int16.tobytes())
        print(f"Ducked music mix created at: {pub_mix_path}")

    return total_dur, line_timings

if __name__ == "__main__":
    raw_files = asyncio.run(generate_all_lines())
    trimmed = trim_and_convert(raw_files)
    total_dur, timings = assemble_and_sync(trimmed)
    print("Done generating voice and word timestamps!")
