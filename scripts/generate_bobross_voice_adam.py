import os
import sys
import json
import base64
import urllib.request
import urllib.error
import subprocess
import wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "voice", "bobross")
LINES_DIR = os.path.join(OUT_DIR, "lines_adam")
os.makedirs(LINES_DIR, exist_ok=True)

API_KEY = os.environ.get("ELEVEN_API_KEY", "sk_a28efb4724cf3ede67abdf968de0cc60e0aaec6bb5e1e77e")
VOICE_ID = "pNInz6obpgDQGcFmaJgB" # Adam (ElevenLabs Premier Storyteller)
MODEL_ID = "eleven_multilingual_v2"

SCRIPT_PATH = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "07_bobross", "script.txt")

def load_script():
    lines = []
    with open(SCRIPT_PATH, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f):
            line = line.strip()
            if not line or not line.startswith("["):
                continue
            tag_end = line.find("]")
            shot_name = line[1:tag_end].strip()
            text = line[tag_end + 1:].strip()
            
            # Calibrated pauses: slightly longer on dramatic turns & name reveal
            pause = 0.08
            if shot_name in ["story_man", "loud_firm", "hated_it", "made_promise", "never_shout", "authority_gone", "name_bobross", "happy_clouds"]:
                pause = 0.14
            elif shot_name in ["mountains_pines"]:
                pause = 0.10

            lines.append((idx + 1, shot_name, text, pause))
    return lines

def fetch_line_with_timestamps(idx, text):
    raw_mp3 = os.path.join(LINES_DIR, f"line_{idx:02d}.mp3")
    raw_json = os.path.join(LINES_DIR, f"line_{idx:02d}.json")

    # Strict caching: if already generated, do not consume API credits!
    if os.path.exists(raw_mp3) and os.path.exists(raw_json) and os.path.getsize(raw_mp3) > 1000:
        print(f"Line {idx:02d} [Cached] - Skipping API request (0 credits used).")
        with open(raw_json, "r", encoding="utf-8") as f:
            data = json.load(f)
        return raw_mp3, data

    print(f"Line {idx:02d} [ElevenLabs API] Generating with Adam ({len(text)} chars): {text[:40]}...")
    payload = json.dumps({
        "text": text,
        "model_id": MODEL_ID,
        "voice_settings": {
            "stability": 0.48,
            "similarity_boost": 0.80,
            "style": 0.15,
            "use_speaker_boost": True
        }
    }).encode("utf-8")

    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps",
        data=payload,
        headers={
            "xi-api-key": API_KEY,
            "Content-Type": "application/json"
        }
    )

    try:
        with urllib.request.urlopen(req) as resp:
            resp_data = json.loads(resp.read().decode("utf-8"))
            audio_bytes = base64.b64decode(resp_data["audio_base64"])
            with open(raw_mp3, "wb") as f:
                f.write(audio_bytes)
            with open(raw_json, "w", encoding="utf-8") as f:
                json.dump(resp_data, f, indent=2)
            cost = resp.headers.get("character-cost", len(text))
            print(f"Line {idx:02d} completed. Cost: {cost} characters.")
            return raw_mp3, resp_data
    except urllib.error.HTTPError as e:
        err_msg = e.read().decode("utf-8")
        raise RuntimeError(f"ElevenLabs API Error on line {idx}: {e.code} - {err_msg}")

def extract_words_from_alignment(alignment, full_text):
    chars = alignment.get("characters", [])
    starts = alignment.get("character_start_times_seconds", [])
    ends = alignment.get("character_end_times_seconds", [])

    words = []
    curr_word = []
    curr_start = None
    curr_end = None

    for c, s, e in zip(chars, starts, ends):
        if c == ' ':
            if curr_word:
                words.append((''.join(curr_word), curr_start, curr_end))
                curr_word = []
                curr_start = None
        else:
            if curr_start is None:
                curr_start = s
            curr_end = e
            curr_word.append(c)

    if curr_word:
        words.append((''.join(curr_word), curr_start, curr_end))

    # Fallback if alignment mismatch
    text_words = full_text.split()
    if len(words) != len(text_words):
        total_dur = ends[-1] if ends else 1.0
        word_dur = total_dur / max(len(text_words), 1)
        fallback = []
        for i, w in enumerate(text_words):
            fallback.append((w, round(i * word_dur, 3), round((i + 1) * word_dur, 3)))
        return fallback

    return words

def main():
    lines = load_script()
    total_chars = sum(len(l[2]) for l in lines)
    print("=" * 60)
    print(f"ElevenLabs Voice Generator: Bob Ross Documentary (Adam - {VOICE_ID})")
    print(f"Total script characters to synthesize: {total_chars}")
    print(f"Monthly free tier limit: 10,000 characters")
    print(f"Safe free allowance usage: {total_chars / 10000 * 100:.1f}% (ZERO DOLLARS)")
    print("=" * 60)

    # Step 1: Fetch/Load all 34 lines
    line_data = []
    for idx, shot_name, text, pause in lines:
        mp3_path, resp_json = fetch_line_with_timestamps(idx, text)
        line_data.append((idx, shot_name, text, pause, mp3_path, resp_json))

    # Step 2: Convert to normalized WAV and measure speech durations
    sample_rate = 48000
    trimmed_lines = []

    for idx, shot_name, text, pause, mp3_path, resp_json in line_data:
        norm_wav = os.path.join(LINES_DIR, f"norm_line_{idx:02d}.wav")
        cmd_norm = [
            "ffmpeg", "-y", "-i", mp3_path,
            "-af", "loudnorm=I=-19:TP=-1.5:LRA=7",
            "-ar", str(sample_rate), "-ac", "2",
            norm_wav
        ]
        subprocess.run(cmd_norm, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        # Silence trimming
        with wave.open(norm_wav, "rb") as wf:
            n_frames = wf.getnframes()
            audio_arr = np.frombuffer(wf.readframes(n_frames), dtype=np.int16)

        data = audio_arr.reshape(-1, 2)
        energy = np.abs(data).max(axis=1)
        thresh = int(32767 * 0.015)
        nz = np.where(energy > thresh)[0]
        if len(nz) > 0:
            s_idx = max(0, nz[0] - int(sample_rate * 0.03))
            e_idx = min(len(data), nz[-1] + int(sample_rate * 0.04))
            trimmed_data = data[s_idx:e_idx]
            lead_in_trim_sec = s_idx / sample_rate
        else:
            trimmed_data = data
            lead_in_trim_sec = 0.0

        trimmed_wav = os.path.join(LINES_DIR, f"trimmed_line_{idx:02d}.wav")
        with wave.open(trimmed_wav, "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            wf.writeframes(trimmed_data.tobytes())

        dur_trimmed = len(trimmed_data) / sample_rate

        # Raw alignment words from ElevenLabs
        alignment = resp_json.get("alignment", {})
        raw_words = extract_words_from_alignment(alignment, text)

        # Offset words by lead_in_trim_sec
        adjusted_words = []
        for w, ws, we in raw_words:
            ws_adj = max(0.0, ws - lead_in_trim_sec)
            we_adj = max(ws_adj + 0.05, we - lead_in_trim_sec)
            adjusted_words.append((w, ws_adj, we_adj))

        trimmed_lines.append({
            "idx": idx,
            "shot_name": shot_name,
            "text": text,
            "pause": pause,
            "trimmed_wav": trimmed_wav,
            "trimmed_dur": dur_trimmed,
            "words": adjusted_words
        })

    # Step 3: Determine speed factor
    total_trimmed_speech = sum(l["trimmed_dur"] for l in trimmed_lines)
    total_pauses = sum(l["pause"] for l in trimmed_lines)
    raw_total = total_trimmed_speech + total_pauses
    print(f"\nTotal raw trimmed speech: {total_trimmed_speech:.2f}s, pauses: {total_pauses:.2f}s (Raw total: {raw_total:.2f}s)")

    # For 'The Man Who Stopped Shouting', Bob Ross's calming story requires a warm, contemplative,
    # natural documentary cadence. A gentle 1.15x atempo factor keeps speech natural and unhurried
    # while fitting cleanly into a ~117s (under 2-minute) vertical documentary short.
    speed_factor = 1.15
    projected_total = (total_trimmed_speech / speed_factor) + total_pauses
    print(f"Applying documentary pacing factor: {speed_factor:.2f}x -> Projected duration: {projected_total:.2f}s (~{int(projected_total*30)} frames)")

    # Step 4: Apply atempo and assemble master track
    total_audio_samples = []
    current_time_sec = 0.0
    all_words = []
    shot_starts = {}

    for l in trimmed_lines:
        idx = l["idx"]
        shot_name = l["shot_name"]
        pause = l["pause"]

        sped_wav = os.path.join(LINES_DIR, f"sped_line_{idx:02d}.wav")
        cmd_speed = [
            "ffmpeg", "-y", "-i", l["trimmed_wav"],
            "-filter:a", f"atempo={speed_factor:.4f}",
            "-ar", str(sample_rate), "-ac", "2",
            sped_wav
        ]
        subprocess.run(cmd_speed, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        with wave.open(sped_wav, "rb") as wf:
            n_frames = wf.getnframes()
            dur = n_frames / sample_rate
            final_bytes = wf.readframes(n_frames)
            line_arr = np.frombuffer(final_bytes, dtype=np.int16)

        shot_starts[shot_name] = round(current_time_sec, 3)

        # Scale word timestamps by speed_factor
        for w, ws, we in l["words"]:
            scaled_s = round(current_time_sec + (ws / speed_factor), 3)
            scaled_e = round(current_time_sec + (we / speed_factor), 3)
            scaled_e = min(scaled_e, current_time_sec + dur)
            all_words.append([w, scaled_s, scaled_e])

        total_audio_samples.append(line_arr)
        current_time_sec += dur

        if pause > 0:
            pause_samples = int(pause * sample_rate) * 2
            silence = np.zeros(pause_samples, dtype=np.int16)
            total_audio_samples.append(silence)
            current_time_sec += pause

    full_audio = np.concatenate(total_audio_samples)
    final_duration = len(full_audio) / (sample_rate * 2)
    total_frames = int(round(final_duration * 30))
    print(f"\n[Master Adam Bob Ross Voice Assembled] Duration: {final_duration:.2f}s ({total_frames} frames)")

    out_voice_path = os.path.join(OUT_DIR, "voice.wav")
    with wave.open(out_voice_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(full_audio.tobytes())

    # Copy to public and kit audio locations
    pub_audio_dir = os.path.join(ROOT, "public", "audio")
    os.makedirs(pub_audio_dir, exist_ok=True)
    pub_voice_path = os.path.join(pub_audio_dir, "bobross_voice.wav")

    kit_public_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "bobross")
    os.makedirs(kit_public_dir, exist_ok=True)
    kit_voice_path = os.path.join(kit_public_dir, "voice.wav")

    import shutil
    shutil.copy2(out_voice_path, pub_voice_path)
    shutil.copy2(out_voice_path, kit_voice_path)

    # Export words.json
    words_data = {
        "duration": round(final_duration, 3),
        "total_words": len(all_words),
        "words": all_words,
        "shot_starts": shot_starts
    }
    words_json_path = os.path.join(OUT_DIR, "words.json")
    with open(words_json_path, "w", encoding="utf-8") as f:
        json.dump(words_data, f, indent=2)

    # Generate timeline.ts
    kit_story_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "07_bobross")
    timeline_ts_path = os.path.join(kit_story_dir, "timeline.ts")

    caps_tuples = []
    chunk_size = 3
    for i in range(0, len(all_words), chunk_size):
        end_idx = min(i + chunk_size - 1, len(all_words) - 1)
        caps_tuples.append([i, end_idx])

    shot_start_frames = {k: int(round(v * 30)) for k, v in shot_starts.items()}

    timeline_code = f"""// GENERATED by generate_bobross_voice_adam.py from ElevenLabs Adam voiceover
export const FPS = 30;
export const OLD_TOTAL = {total_frames};
export const WORDS: [string, number, number][] = {json.dumps(all_words)};
export const CAPS: [number, number][] = {json.dumps(caps_tuples)};
export const SHOT_START: Record<string, number> = {json.dumps(shot_start_frames)};
export const SHOT_REAL: Record<string, number> = {json.dumps(shot_starts)};
export const WORDS_REAL: [string, number, number][] = {json.dumps(all_words)};
export const END_REAL = {final_duration:.2f};
export const VOICE_END = {final_duration:.3f};
export const WARP: [number, number][] = [[0, 0], [{final_duration:.3f}, {final_duration:.3f}]];
export const warp = (t: number) => t;
"""
    with open(timeline_ts_path, "w", encoding="utf-8") as f:
        f.write(timeline_code)

    print(f"Generated timeline.ts with {len(shot_starts)} shots, {len(all_words)} words, total {total_frames} frames ({final_duration:.2f}s).")

if __name__ == "__main__":
    main()
