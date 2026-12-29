import os
import sys
import json
import re
import wave
import asyncio
import subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "voice", "sun")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

# Voice Casting:
# Primary: en-US-GuyNeural (punchy, charismatic, conversational science storyteller like Bat Bomb)
VOICE_MAIN = "en-US-GuyNeural"

# 29 Sentences = 29 Distinct Scenes
# Tuned for ~54-56s YouTube Shorts target (sub-60s hard ceiling for Shorts)
LINES = [
    # 1. Hook
    (1, VOICE_MAIN,
     "If the Sun vanished right now, you'd keep tanning for eight minutes.",
     "If the Sun vanished right now, you'd keep tanning for eight minutes.",
     0.16, "+32%", "+1Hz"),

    # 2. Beach premise
    (2, VOICE_MAIN,
     "Imagine you're lying on a beach, and the Sun just disappears.",
     "Imagine you're lying on a beach, and the Sun just disappears.",
     0.14, "+34%", "+0Hz"),

    # 3. Poof. Gone.
    (3, VOICE_MAIN,
     "Poof. Gone.",
     "Poof. Gone.",
     0.16, "+22%", "-1Hz"),

    # 4. Don't notice
    (4, VOICE_MAIN,
     "And you don't notice.",
     "And you don't notice.",
     0.14, "+34%", "+0Hz"),

    # 5. Sky bright
    (5, VOICE_MAIN,
     "The sky stays bright.",
     "The sky stays bright.",
     0.14, "+36%", "+1Hz"),

    # 6. Sea sparkles
    (6, VOICE_MAIN,
     "The sea sparkles.",
     "The sea sparkles.",
     0.14, "+36%", "+1Hz"),

    # 7. Sunscreen guy
    (7, VOICE_MAIN,
     "Some guy two umbrellas down is still putting on sunscreen, for a Sun that isn't there.",
     "Some guy two umbrellas down is still putting on sunscreen, for a Sun that isn't there.",
     0.16, "+35%", "+1Hz"),

    # 8. Sunlight speed
    (8, VOICE_MAIN,
     "You see, sunlight takes eight minutes and twenty seconds to reach Earth.",
     "You see, sunlight takes eight minutes and twenty seconds to reach Earth.",
     0.15, "+34%", "+0Hz"),

    # 9. Left sun 8 mins ago
    (9, VOICE_MAIN,
     "So everything you're seeing right now left the Sun eight minutes ago.",
     "So everything you're seeing right now left the Sun eight minutes ago.",
     0.15, "+35%", "+0Hz"),

    # 10. Weird part
    (10, VOICE_MAIN,
     "But here's the weird part.",
     "But here's the weird part.",
     0.15, "+30%", "+1Hz"),

    # 11. Gravity speed
    (11, VOICE_MAIN,
     "Gravity travels at the same speed.",
     "Gravity travels at the same speed.",
     0.15, "+32%", "+2Hz"),

    # 12. Empty orbit
    (12, VOICE_MAIN,
     "So the Earth keeps going around the spot where the Sun used to be, like nothing happened.",
     "So the Earth keeps going around the spot where the Sun used to be, like nothing happened.",
     0.16, "+35%", "+0Hz"),

    # 13. Planet enjoying
    (13, VOICE_MAIN,
     "For eight whole minutes, the entire planet is enjoying a Sun that's already gone.",
     "For eight whole minutes, the entire planet is enjoying a Sun that's already gone.",
     0.16, "+33%", "+1Hz"),

    # 14. Two things
    (14, VOICE_MAIN,
     "Then two things happen at once.",
     "Then two things happen at once.",
     0.15, "+30%", "+0Hz"),

    # 15. Light cuts out
    (15, VOICE_MAIN,
     "The light cuts out.",
     "The light cuts out.",
     0.15, "+28%", "-1Hz"),

    # 16. Earth lets go
    (16, VOICE_MAIN,
     "And the Earth lets go.",
     "And the Earth lets go.",
     0.16, "+30%", "-1Hz"),

    # 17. No sunset
    (17, VOICE_MAIN,
     "No sunset.",
     "No sunset.",
     0.14, "+28%", "-1Hz"),

    # 18. Total darkness
    (18, VOICE_MAIN,
     "Just total darkness.",
     "Just total darkness.",
     0.16, "+24%", "-2Hz"),

    # 19. Moon goes black
    (19, VOICE_MAIN,
     "The Moon goes black too, because it only shines by reflecting the Sun.",
     "The Moon goes black too, because it only shines by reflecting the Sun.",
     0.15, "+34%", "-1Hz"),

    # 20. Stars left
    (20, VOICE_MAIN,
     "Only the stars are left.",
     "Only the stars are left.",
     0.16, "+30%", "+0Hz"),

    # 21. Slingshot
    (21, VOICE_MAIN,
     "And the Earth shoots off in a straight line at thirty kilometers per second, like a ball when you let go of the string.",
     "And the Earth shoots off in a straight line at thirty kilometers per second, like a ball when you let go of the string.",
     0.16, "+36%", "+1Hz"),

    # 22. Freezing week 1
    (22, VOICE_MAIN,
     "Within a week, the average temperature is below freezing.",
     "Within a week, the average temperature is below freezing.",
     0.15, "+33%", "-1Hz"),

    # 23. Ponds freeze solid
    (23, VOICE_MAIN,
     "Small ponds freeze solid in days.",
     "Small ponds freeze solid in days.",
     0.15, "+33%", "-1Hz"),

    # 24. Minus 73 Celsius
    (24, VOICE_MAIN,
     "By the end of the first year, it's around minus seventy-three Celsius.",
     "By the end of the first year, it's around minus seventy-three Celsius.",
     0.16, "+33%", "-2Hz"),

    # 25. But the oceans?
    (25, VOICE_MAIN,
     "But the oceans?",
     "But the oceans?",
     0.15, "+28%", "+2Hz"),

    # 26. Ice blanket
    (26, VOICE_MAIN,
     "Only the surface freezes, and that ice works like a blanket, keeping the deep water liquid for hundreds of thousands of years.",
     "Only the surface freezes, and that ice works like a blanket, keeping the deep water liquid for hundreds of thousands of years.",
     0.16, "+36%", "+0Hz"),

    # 27. Deep-sea vents bacteria
    (27, VOICE_MAIN,
     "And bacteria around deep-sea vents don't need the Sun at all.",
     "And bacteria around deep-sea vents don't need the Sun at all.",
     0.16, "+34%", "+1Hz"),

    # 28. Be honest
    (28, VOICE_MAIN,
     "So be honest.",
     "So be honest.",
     0.15, "+28%", "+0Hz"),

    # 29. Ending question
    (29, VOICE_MAIN,
     "What would you do with your eight minutes?",
     "What would you do with your eight minutes?",
     0.25, "+30%", "+1Hz"),
]

SHOT_TAGS = [
    "hook_tan",
    "beach_imagine",
    "poof_gone",
    "dont_notice",
    "sky_bright",
    "sea_sparkles",
    "sunscreen_guy",
    "sunlight_speed",
    "eight_mins_ago",
    "weird_part",
    "gravity_speed",
    "empty_orbit",
    "planet_enjoying",
    "two_things",
    "light_cuts",
    "earth_lets_go",
    "no_sunset",
    "total_darkness",
    "moon_black",
    "stars_left",
    "earth_shoots",
    "week_freezing",
    "ponds_freeze",
    "year_seventy_three",
    "oceans_question",
    "ice_blanket",
    "vent_bacteria",
    "be_honest",
    "eight_minutes_choice",
]

async def generate_line_async(idx, voice, speak_text, rate, pitch):
    import edge_tts
    raw_mp3 = os.path.join(LINES_DIR, f"raw_line_{idx:02d}.mp3")
    print(f"Generating line {idx:02d} [{voice}] (rate={rate}, pitch={pitch}): {speak_text[:40]}...")
    comm = edge_tts.Communicate(speak_text, voice, rate=rate, pitch=pitch)
    await comm.save(raw_mp3)
    return raw_mp3

async def generate_all_lines():
    print(f"[Edge TTS] Generating {len(LINES)} lines for 'If The Sun Vanished' (~54s target)...")
    raw_files = []
    for idx, voice, speak_text, cap_text, pause, rate, pitch in LINES:
        raw_mp3 = await generate_line_async(idx, voice, speak_text, rate, pitch)
        raw_files.append((idx, cap_text, raw_mp3, pause))
    return raw_files

def trim_and_convert(raw_files, target_sr=48000):
    trimmed_audios = []
    for idx, cap_text, raw_path, pause in raw_files:
        norm_path = os.path.join(LINES_DIR, f"norm_line_{idx:02d}.wav")
        cmd = [
            "ffmpeg", "-y", "-i", raw_path,
            "-ar", str(target_sr), "-ac", "2", norm_path
        ]
        subprocess.run(cmd, capture_output=True, check=True)
        
        with wave.open(norm_path, "rb") as w:
            n_frames = w.getnframes()
            data = np.frombuffer(w.readframes(n_frames), dtype=np.int16).reshape(-1, 2)
            
            # Trim quiet leading/trailing silence (< 1% amplitude)
            energy = np.abs(data).max(axis=1)
            thresh = int(32767 * 0.01)
            nonzero = np.where(energy > thresh)[0]
            if len(nonzero) > 0:
                first = max(0, nonzero[0] - int(0.02 * target_sr))
                last = min(len(data), nonzero[-1] + int(0.03 * target_sr))
                trimmed_data = data[first:last]
            else:
                trimmed_data = data

            trimmed_audios.append((idx, cap_text, trimmed_data, pause))
    return trimmed_audios

def assemble_and_sync(trimmed_audios, target_sr=48000):
    out_voice_path = os.path.join(OUT_DIR, "voice.wav")
    words_json_path = os.path.join(OUT_DIR, "words.json")
    
    pub_audio_dir = os.path.join(ROOT, "public", "audio")
    os.makedirs(pub_audio_dir, exist_ok=True)
    pub_voice_path = os.path.join(pub_audio_dir, "sun_voice.wav")
    pub_words_path = os.path.join(pub_audio_dir, "sun_words.json")

    kit_public_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "sun")
    os.makedirs(kit_public_dir, exist_ok=True)
    kit_voice_path = os.path.join(kit_public_dir, "voice.wav")
    kit_words_path = os.path.join(kit_public_dir, "words.json")

    all_audio_parts = []
    word_records = []
    cursor_time = 0.0
    line_timings = []

    for (idx, cap_text, audio_data, pause), tag in zip(trimmed_audios, SHOT_TAGS):
        line_start = cursor_time
        line_dur = len(audio_data) / target_sr
        line_end = line_start + line_dur
        all_audio_parts.append(audio_data)

        # Clean words for kinetic captions
        clean_text = cap_text.replace('"', '').replace("'", "'")
        words = clean_text.split()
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
            "text": cap_text,
            "start": round(line_start, 3),
            "end": round(line_end, 3),
            "dur": round(line_dur, 3),
            "pause": pause
        })

        cursor_time = line_end

        # Pause between scenes (Universal Rule 10: breathing room & clean shot boundaries)
        if pause > 0:
            pause_samples = int(pause * target_sr)
            silence = np.zeros((pause_samples, 2), dtype=np.int16)
            all_audio_parts.append(silence)
            cursor_time += pause

    final_audio = np.concatenate(all_audio_parts, axis=0)
    total_dur = len(final_audio) / target_sr

    print(f"\n[Done] Total Assembled Audio: {total_dur:.2f}s ({len(final_audio)} samples @ {target_sr}Hz)")
    print(f"Total Words Aligned: {len(word_records)}")

    # Write wav files
    for p in [out_voice_path, pub_voice_path, kit_voice_path]:
        with wave.open(p, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(target_sr)
            w.writeframes(final_audio.tobytes())
        print(f"Saved: {p}")

    # Write words.json
    manifest = {
        "audio_file": "voice.wav",
        "sample_rate": target_sr,
        "total_duration": round(total_dur, 3),
        "total_frames": int(round(total_dur * 30)),
        "lines": line_timings,
        "words": word_records
    }
    for p in [words_json_path, pub_words_path, kit_words_path]:
        with open(p, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)
        print(f"Saved: {p}")

    return manifest

if __name__ == "__main__":
    raw_files = asyncio.run(generate_all_lines())
    trimmed = trim_and_convert(raw_files)
    manifest = assemble_and_sync(trimmed)
    print(f"All done! Total duration: {manifest['total_duration']}s ({manifest['total_frames']} frames)")
