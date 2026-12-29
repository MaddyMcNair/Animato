import os
import sys
import json
import re
import wave
import subprocess
import numpy as np
from scipy import signal
import scipy.io.wavfile as wavfile
from google import genai
from google.genai import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API_KEY = "AQ.Ab8RN6IRToPftO-gYuD-VTmunOSrJrF6O3DQEkk1SoAhjPZwTQ"
VOICE_NAME = "Puck"
OUT_DIR = os.path.join(ROOT, "voice", "stink")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

# 18 Exact lines for The Great Stink of 1858
LINES = [
    (1, "Britain's most powerful men soaked their curtains in chemicals to survive a river.", 0.22),
    (2, "You see, it's the summer of 1858, and all of London's sewage flows straight into the Thames.", 0.18),
    (3, "Then comes a heatwave.", 0.25),
    (4, "The river shrinks. The filth bakes in the sun. And the smell floods into Parliament, right beside the water.", 0.22),
    (5, "So Parliament soaks its curtains in chloride of lime.", 0.20),
    (6, "It doesn't work. Curtains versus a river was never a fair fight.", 0.35), # Deadpan beat
    (7, "So they shut the windows. Still stinks.", 0.25),
    (8, "So they pour lime and chemicals into the river itself.", 0.22),
    (9, "Nothing works. Lawmakers debate with handkerchiefs over their noses, and the nearby courts give up and close.", 0.25),
    (10, "Meanwhile, an engineer has a plan for new sewers sitting on a shelf. There's never any money.", 0.25),
    (11, "You see, almost everyone believes bad air causes disease.", 0.20),
    (12, "And now the lawmakers think the stink is killing them.", 0.25),
    (13, "The chancellor calls the Thames a pool straight out of the underworld.", 0.22),
    (14, "So they pass the sewer bill in eighteen days. Years of arguing, fixed by a smell.", 0.30),
    (15, "The engineer builds 1,100 miles of sewers from 318 million bricks.", 0.20),
    (16, "They carry the waste away east, far downstream of the city.", 0.30),
    (17, "But the smell was never the killer. A doctor had already pointed at the water. Hardly anyone listened.", 0.35),
    (18, "And the last cholera outbreak hit the one part of London the sewers hadn't reached yet.", 1.00), # Slower delivery & 1.0s hold on finale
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
    import time
    print(f"[Gemini TTS] Generating 18 lines using voice '{VOICE_NAME}'...")
    raw_files = []
    for idx, text, pause in LINES:
        raw_path = os.path.join(LINES_DIR, f"raw_line_{idx:02d}.wav")
        while not os.path.exists(raw_path) or os.path.getsize(raw_path) < 1000:
            print(f"Generating line {idx:02d}: {text[:45]}...")
            try:
                resp = client.models.generate_content(
                    model="gemini-3.8-flash-tts",
                    contents=text,
                    config=config
                )
                raw_data = resp.candidates[0].content.parts[0].inline_data.data
                with open(raw_path, "wb") as f:
                    f.write(raw_data)
                print(f"  Line {idx:02d} saved ({len(raw_data)} bytes).")
                time.sleep(2.0)
            except Exception as e:
                err_str = str(e)
                if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
                    print("  Hit Free Tier rate limit (3 RPM). Waiting 25s before retrying...")
                    time.sleep(25.0)
                else:
                    raise e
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
    pub_voice_path = os.path.join(pub_audio_dir, "stink_voice.wav")
    pub_words_path = os.path.join(pub_audio_dir, "stink_words.json")

    all_audio_parts = []
    word_records = []
    cursor_time = 0.0
    line_timings = []

    for idx, text, audio_data, pause in trimmed_audios:
        line_start = cursor_time
        line_dur = len(audio_data) / target_sr
        line_end = line_start + line_dur
        all_audio_parts.append(audio_data)

        # Words distribution based on character length weighting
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

    # Now create ducked music mix (stink_mix.wav)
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

        voice_f = final_audio.astype(np.float32) / 32768.0
        n_samples = len(voice_f)

        # Loop music
        looped_music = np.zeros((n_samples, 2), dtype=np.float32)
        m_len = len(music_f)
        cur = 0
        while cur < n_samples:
            take = min(m_len, n_samples - cur)
            looped_music[cur:cur + take] = music_f[:take]
            cur += take

        # Calculate ducking envelope
        voice_env = np.abs(voice_f[:, 0]) + np.abs(voice_f[:, 1])
        kernel = np.hanning(int(0.18 * target_sr))
        kernel /= kernel.sum()
        voice_env = signal.convolve(voice_env, kernel, mode="same")
        duck_gain = np.interp(voice_env, [0.01, 0.15], [0.24, 0.14])

        music_ducked = looped_music * duck_gain[:, None]

        # Smooth fade out at end
        fade_out_samples = int(1.5 * target_sr)
        fade_out = np.linspace(1.0, 0.0, fade_out_samples)
        music_ducked[-fade_out_samples:, 0] *= fade_out
        music_ducked[-fade_out_samples:, 1] *= fade_out

        mix = voice_f + music_ducked
        peak = np.max(np.abs(mix))
        if peak > 0.95:
            mix = mix * (0.95 / peak)

        mix_i16 = (mix * 32767).astype(np.int16)
        pub_mix_path = os.path.join(pub_audio_dir, "stink_mix.wav")
        wavfile.write(pub_mix_path, target_sr, mix_i16)
        print(f"Mix written to: {pub_mix_path}")

    return total_dur, line_timings

if __name__ == "__main__":
    raws = generate_lines()
    trimmed = trim_and_convert(raws)
    total_dur, timings = assemble_and_sync(trimmed)
    print("Done! Total duration:", total_dur)
