import os
import sys
import json
import re
import wave
import asyncio
import subprocess
import numpy as np
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "voice", "sun")
LINES_DIR = os.path.join(OUT_DIR, "lines_christopher")
os.makedirs(LINES_DIR, exist_ok=True)

# Master Voice: en-US-ChristopherNeural (Rich, warm, emotional, dramatic storytelling from Alexander)
VOICE_MAIN = "en-US-ChristopherNeural"

# 29 Sentences = 29 Distinct Scenes
# Tuned for ~56-58s YouTube Shorts target with rich emotional acting
LINES = [
    # 1. Hook (intriguing, welcoming)
    (1, VOICE_MAIN,
     "If the Sun vanished right now, you'd keep tanning for eight minutes.",
     "If the Sun vanished right now, you'd keep tanning for eight minutes.",
     0.06, "+34%", "+1Hz"),

    # 2. Beach premise (warm, relaxed)
    (2, VOICE_MAIN,
     "Imagine you're lying on a beach, and the Sun just disappears.",
     "Imagine you're lying on a beach, and the Sun just disappears.",
     0.06, "+35%", "+0Hz"),

    # 3. Poof. Gone. (deadpan comic punch)
    (3, VOICE_MAIN,
     "Poof. Gone.",
     "Poof. Gone.",
     0.12, "+24%", "-1Hz"),

    # 4. Don't notice (ironic smirk)
    (4, VOICE_MAIN,
     "And you don't notice.",
     "And you don't notice.",
     0.06, "+35%", "+1Hz"),

    # 5. Sky bright (upbeat)
    (5, VOICE_MAIN,
     "The sky stays bright.",
     "The sky stays bright.",
     0.06, "+36%", "+1Hz"),

    # 6. Sea sparkles (breezy)
    (6, VOICE_MAIN,
     "The sea sparkles.",
     "The sea sparkles.",
     0.06, "+36%", "+1Hz"),

    # 7. Sunscreen guy (comedic bemusement)
    (7, VOICE_MAIN,
     "Some guy two umbrellas down is still putting on sunscreen, for a Sun that isn't there.",
     "Some guy two umbrellas down is still putting on sunscreen, for a Sun that isn't there.",
     0.08, "+35%", "+1Hz"),

    # 8. Sunlight speed (curious explainer)
    (8, VOICE_MAIN,
     "You see, sunlight takes eight minutes and twenty seconds to reach Earth.",
     "You see, sunlight takes eight minutes and twenty seconds to reach Earth.",
     0.06, "+34%", "+0Hz"),

    # 9. Left sun 8 mins ago (marveling)
    (9, VOICE_MAIN,
     "So everything you're seeing right now left the Sun eight minutes ago.",
     "So everything you're seeing right now left the Sun eight minutes ago.",
     0.06, "+35%", "+0Hz"),

    # 10. Weird part (conspiratorial lean-in)
    (10, VOICE_MAIN,
     "But here's the weird part.",
     "But here's the weird part.",
     0.06, "+28%", "+2Hz"),

    # 11. Gravity speed (mind-bending)
    (11, VOICE_MAIN,
     "Gravity travels at the same speed.",
     "Gravity travels at the same speed.",
     0.06, "+32%", "+2Hz"),

    # 12. Empty orbit (wonder)
    (12, VOICE_MAIN,
     "So the Earth keeps going around the spot where the Sun used to be, like nothing happened.",
     "So the Earth keeps going around the spot where the Sun used to be, like nothing happened.",
     0.08, "+35%", "+0Hz"),

    # 13. Planet enjoying (playful irony)
    (13, VOICE_MAIN,
     "For eight whole minutes, the entire planet is enjoying a Sun that's already gone.",
     "For eight whole minutes, the entire planet is enjoying a Sun that's already gone.",
     0.08, "+34%", "+1Hz"),

    # 14. Two things (tense warning build-up)
    (14, VOICE_MAIN,
     "Then two things happen at once.",
     "Then two things happen at once.",
     0.08, "+26%", "-1Hz"),

    # 15. Light cuts out (instant shock)
    (15, VOICE_MAIN,
     "The light cuts out.",
     "The light cuts out.",
     0.10, "+22%", "-2Hz"),

    # 16. Earth lets go (snap)
    (16, VOICE_MAIN,
     "And the Earth lets go.",
     "And the Earth lets go.",
     0.10, "+25%", "-1Hz"),

    # 17. No sunset (dark hush)
    (17, VOICE_MAIN,
     "No sunset.",
     "No sunset.",
     0.08, "+22%", "-2Hz"),

    # 18. Total darkness (ominous silence)
    (18, VOICE_MAIN,
     "Just total darkness.",
     "Just total darkness.",
     0.10, "+22%", "-2Hz"),

    # 19. Moon black (grim physics)
    (19, VOICE_MAIN,
     "The Moon goes black too, because it only shines by reflecting the Sun.",
     "The Moon goes black too, because it only shines by reflecting the Sun.",
     0.08, "+33%", "-1Hz"),

    # 20. Stars left (vast awe)
    (20, VOICE_MAIN,
     "Only the stars are left.",
     "Only the stars are left.",
     0.08, "+26%", "+0Hz"),

    # 21. Earth shoots (rocket acceleration)
    (21, VOICE_MAIN,
     "And the Earth shoots off in a straight line at thirty kilometers per second, like a ball when you let go of the string.",
     "And the Earth shoots off in a straight line at thirty kilometers per second, like a ball when you let go of the string.",
     0.08, "+36%", "+1Hz"),

    # 22. Week freezing (shivering onset)
    (22, VOICE_MAIN,
     "Within a week, the average temperature is below freezing.",
     "Within a week, the average temperature is below freezing.",
     0.08, "+32%", "-1Hz"),

    # 23. Ponds freeze (crisp ice crack)
    (23, VOICE_MAIN,
     "Small ponds freeze solid in days.",
     "Small ponds freeze solid in days.",
     0.08, "+32%", "-1Hz"),

    # 24. Minus 73 (deep arctic chill)
    (24, VOICE_MAIN,
     "By the end of the first year, it's around minus seventy-three Celsius.",
     "By the end of the first year, it's around minus seventy-three Celsius.",
     0.10, "+30%", "-2Hz"),

    # 25. Oceans question (curious pivot)
    (25, VOICE_MAIN,
     "But the oceans?",
     "But the oceans?",
     0.08, "+26%", "+2Hz"),

    # 26. Ice blanket (protective warmth)
    (26, VOICE_MAIN,
     "Only the surface freezes, and that ice works like a blanket, keeping the deep water liquid for hundreds of thousands of years.",
     "Only the surface freezes, and that ice works like a blanket, keeping the deep water liquid for hundreds of thousands of years.",
     0.08, "+35%", "+1Hz"),

    # 27. Vent bacteria (playful survival)
    (27, VOICE_MAIN,
     "And bacteria around deep-sea vents don't need the Sun at all.",
     "And bacteria around deep-sea vents don't need the Sun at all.",
     0.08, "+35%", "+1Hz"),

    # 28. Be honest (intimate direct look)
    (28, VOICE_MAIN,
     "So be honest.",
     "So be honest.",
     0.10, "+24%", "+1Hz"),

    # 29. Choice (thoughtful final punchline)
    (29, VOICE_MAIN,
     "What would you do with your eight minutes?",
     "What would you do with your eight minutes?",
     0.20, "+22%", "+0Hz"),
]

async def generate_line_async(idx, voice, speak_text, rate, pitch):
    raw_mp3 = os.path.join(LINES_DIR, f"line_{idx:02d}.mp3")
    print(f"Generating line {idx:02d} [{voice}] (rate={rate}, pitch={pitch}): {speak_text[:40]}...")
    comm = edge_tts.Communicate(speak_text, voice, rate=rate, pitch=pitch)
    await comm.save(raw_mp3)
    return raw_mp3

async def main():
    print(f"[Edge TTS] Generating 29 lines using Christopher voice with emotional acting...")
    raw_files = []
    for idx, voice, speak_text, cap_text, pause, rate, pitch in LINES:
        raw_mp3 = await generate_line_async(idx, voice, speak_text, rate, pitch)
        raw_files.append((idx, raw_mp3, speak_text, cap_text, pause))

    print("\n[Normalizing & Aligning Words]...")
    total_audio_samples = []
    sample_rate = 48000
    current_time_sec = 0.0
    all_words = []
    shot_starts = {}

    shot_names = [
        "hook_tan", "beach_imagine", "poof_gone", "dont_notice", "sky_bright",
        "sea_sparkles", "sunscreen_guy", "sunlight_speed", "eight_mins_ago",
        "weird_part", "gravity_speed", "empty_orbit", "planet_enjoying",
        "two_things", "light_cuts", "earth_lets_go", "no_sunset", "total_darkness",
        "moon_black", "stars_left", "earth_shoots", "week_freezing", "ponds_freeze",
        "year_seventy_three", "oceans_question", "ice_blanket", "vent_bacteria",
        "be_honest", "eight_minutes_choice"
    ]

    for idx, raw_mp3, speak_text, cap_text, pause in raw_files:
        norm_wav = os.path.join(LINES_DIR, f"norm_line_{idx:02d}.wav")
        cmd_norm = [
            "ffmpeg", "-y", "-i", raw_mp3,
            "-af", "loudnorm=I=-19:TP=-1.5:LRA=7",
            "-ar", str(sample_rate), "-ac", "2",
            norm_wav
        ]
        subprocess.run(cmd_norm, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        # 1. Energy-based silence trimming to remove edge-tts dead air
        with wave.open(norm_wav, "rb") as wf:
            n_frames = wf.getnframes()
            raw_bytes = wf.readframes(n_frames)
            audio_arr = np.frombuffer(raw_bytes, dtype=np.int16)

        data = audio_arr.reshape(-1, 2)
        energy = np.abs(data).max(axis=1)
        thresh = int(32767 * 0.015)
        nz = np.where(energy > thresh)[0]
        if len(nz) > 0:
            s = max(0, nz[0] - int(sample_rate * 0.03))
            e = min(len(data), nz[-1] + int(sample_rate * 0.04))
            trimmed_data = data[s:e]
        else:
            trimmed_data = data

        trimmed_wav = os.path.join(LINES_DIR, f"trimmed_line_{idx:02d}.wav")
        with wave.open(trimmed_wav, "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            wf.writeframes(trimmed_data.tobytes())

        # 2. Calibrated tempo factor (1.06x) for tight <60s YouTube Shorts cadence
        sped_wav = os.path.join(LINES_DIR, f"sped_line_{idx:02d}.wav")
        cmd_speed = [
            "ffmpeg", "-y", "-i", trimmed_wav,
            "-filter:a", "atempo=1.06",
            "-ar", str(sample_rate), "-ac", "2",
            sped_wav
        ]
        subprocess.run(cmd_speed, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        with wave.open(sped_wav, "rb") as wf:
            n_frames_final = wf.getnframes()
            dur = n_frames_final / sample_rate
            final_bytes = wf.readframes(n_frames_final)
            line_final_arr = np.frombuffer(final_bytes, dtype=np.int16)

        shot_name = shot_names[idx - 1]
        shot_starts[shot_name] = round(current_time_sec, 3)

        words_in_line = cap_text.split()
        n_words = len(words_in_line)
        word_dur = dur / max(n_words, 1)

        for w_i, word in enumerate(words_in_line):
            w_start = round(current_time_sec + w_i * word_dur, 3)
            w_end = round(current_time_sec + (w_i + 1) * word_dur, 3)
            all_words.append([word, w_start, w_end])

        total_audio_samples.append(line_final_arr)
        current_time_sec += dur

        if pause > 0:
            pause_samples = int(pause * sample_rate) * 2
            silence = np.zeros(pause_samples, dtype=np.int16)
            total_audio_samples.append(silence)
            current_time_sec += pause

    full_audio = np.concatenate(total_audio_samples)
    final_duration = len(full_audio) / (sample_rate * 2)
    print(f"\n[Master Voice Assembled] Duration: {final_duration:.2f}s ({len(full_audio)} samples)")

    out_voice_path = os.path.join(OUT_DIR, "voice.wav")
    with wave.open(out_voice_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(full_audio.tobytes())

    pub_audio_dir = os.path.join(ROOT, "public", "audio")
    os.makedirs(pub_audio_dir, exist_ok=True)
    pub_voice_path = os.path.join(pub_audio_dir, "sun_voice.wav")

    kit_public_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "sun")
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
    kit_story_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "src", "videos", "06_sun")
    timeline_ts_path = os.path.join(kit_story_dir, "timeline.ts")

    caps_tuples = []
    chunk_size = 3
    for i in range(0, len(all_words), chunk_size):
        end_idx = min(i + chunk_size - 1, len(all_words) - 1)
        caps_tuples.append([i, end_idx])

    shot_start_frames = {k: int(round(v * 30)) for k, v in shot_starts.items()}
    total_frames = int(round(final_duration * 30))

    timeline_code = f"""// GENERATED by generate_sun_voice_christopher.py from Christopher voiceover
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
    asyncio.run(main())
