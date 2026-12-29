import os
import sys
import json
import re
import wave
import asyncio
import subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "voice", "alexander")
LINES_DIR = os.path.join(OUT_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

# Voice Casting:
# Primary: en-US-GuyNeural (energetic, punchy, modern conversational storyteller like Bat Bomb)
# Quoted accents: Pitch modulations on GuyNeural for youthful defiance & snarky courtiers
VOICE_MAIN = "en-US-GuyNeural"

# 23 Sentences = 23 Distinct Scenes
# Tuned for ~55-58s YouTube Shorts target with rapid-fire Bat Bomb pacing (4.0-4.4 wps)
LINES = [
    # 1. Hook (slightly measured for clarity)
    (1, VOICE_MAIN,
     "A twelve-year-old bet a king he could ride the horse nobody could.",
     "A twelve-year-old bet a king he could ride the horse nobody could.",
     0.15, "+28%", "+0Hz"),

    # 2. Fortune
    (2, VOICE_MAIN,
     "You see, a horse dealer brings the king a stallion for thirteen talents, an absolute fortune.",
     "You see, a horse dealer brings the king a stallion for thirteen talents, a fortune.",
     0.14, "+42%", "+0Hz"),

    # 3. Wild
    (3, VOICE_MAIN,
     "But the horse is wild!",
     "But the horse is wild.",
     0.14, "+40%", "+1Hz"),

    # 4. Horsemen thrown
    (4, VOICE_MAIN,
     "The king's best horsemen try to climb on, and one by one, they get sent packing!",
     "The king's best horsemen try to climb on, and one by one, they get sent packing.",
     0.14, "+44%", "+1Hz"),

    # 5. Dismissal
    (5, VOICE_MAIN,
     "The king orders it taken away.",
     "The king orders it taken away.",
     0.14, "+42%", "-1Hz"),

    # 6. Son steps up
    (6, VOICE_MAIN,
     "That's when his son speaks up.",
     "That's when his son speaks up.",
     0.12, "+42%", "+0Hz"),

    # 7. Boy speaks (spirited, youthful defiance)
    (7, VOICE_MAIN,
     "\"What a horse they're losing!\" the boy says, \"just because nobody knows how to handle him!\"",
     "\"What a horse they're losing,\" the boy says, \"just because nobody knows how to handle him.\"",
     0.15, "+38%", "+3Hz"),

    # 8. Court laughs
    (8, VOICE_MAIN,
     "The whole court bursts out laughing!",
     "The whole court bursts out laughing.",
     0.14, "+44%", "+1Hz"),

    # 9. King asks
    (9, VOICE_MAIN,
     "The king asks what the boy will pay if he fails.",
     "The king asks what the boy will pay if he fails.",
     0.12, "+42%", "-1Hz"),

    # 10. Boy wager
    (10, VOICE_MAIN,
     "The boy says, the price of the horse.",
     "The boy says, the price of the horse.",
     0.15, "+38%", "+2Hz"),

    # 11. Courtier snorts
    (11, VOICE_MAIN,
     "\"Sure, kid!\" a courtier snorts. \"Next thing you know, you'll tame the ocean!\"",
     "\"Sure, kid,\" a courtier snorts. \"Next, you'll tame the ocean.\"",
     0.15, "+36%", "+3Hz"),

    # 12. Bets
    (12, VOICE_MAIN,
     "Now the courtiers are thrilled. They bet on how long the boy will last. Two seconds? Three?",
     "Now the courtiers are thrilled. They bet on how long the boy will last. Two seconds? Three?",
     0.14, "+44%", "+1Hz"),

    # 13. Calm
    (13, VOICE_MAIN,
     "But the boy doesn't charge.",
     "But the boy doesn't charge.",
     0.14, "+40%", "-1Hz"),

    # 14. Face the sun
    (14, VOICE_MAIN,
     "He walks up slowly, takes the reins, and turns the horse to face the sun.",
     "He walks up slowly, takes the reins, and turns the horse to face the sun.",
     0.14, "+42%", "+0Hz"),

    # 15. Mount
    (15, VOICE_MAIN,
     "He strokes its neck, drops his cloak, and jumps on!",
     "He strokes its neck, drops his cloak, and jumps on.",
     0.14, "+44%", "+1Hz"),

    # 16. Runs
    (16, VOICE_MAIN,
     "The horse doesn't throw him. It runs!",
     "The horse doesn't throw him. It runs.",
     0.15, "+45%", "+2Hz"),

    # 17. Silence
    (17, VOICE_MAIN,
     "And the laughing stops. The whole court goes silent.",
     "And the laughing stops. The whole court goes silent.",
     0.18, "+36%", "-2Hz"),

    # 18. Epiphany
    (18, VOICE_MAIN,
     "You see, the horse was never wild.",
     "You see, the horse was never wild.",
     0.14, "+40%", "+0Hz"),

    # 19. Shadow
    (19, VOICE_MAIN,
     "It was scared of its own shadow, which jumped around in front of it every single time it moved!",
     "It was scared of its own shadow, which jumped around in front of it every time it moved.",
     0.14, "+44%", "+1Hz"),

    # 20. Turned around
    (20, VOICE_MAIN,
     "Everyone else tried to beat it. The boy just turned it around.",
     "Everyone else tried to beat it. The boy just turned it around.",
     0.15, "+42%", "+0Hz"),

    # 21. Alexander reveal
    (21, VOICE_MAIN,
     "His name was Alexander, Alexander the Great.",
     "His name was Alexander, Alexander the Great.",
     0.15, "+32%", "+0Hz"),

    # 22. Known world
    (22, VOICE_MAIN,
     "That horse carried him across the known world.",
     "That horse carried him across the known world.",
     0.14, "+40%", "+0Hz"),

    # 23. Bucephala
    (23, VOICE_MAIN,
     "And when it died, he named a city after it.",
     "And when it died, he named a city after it.",
     0.60, "+34%", "-1Hz"),
]

SHOT_TAGS = [
    "hook_bet",
    "dealer_stallion",
    "wild_horse",
    "horsemen_thrown",
    "king_dismissal",
    "son_steps_up",
    "boy_speaks",
    "court_laughs",
    "king_challenge",
    "boy_wager",
    "courtier_sneer",
    "crowd_bets",
    "boy_calm_walk",
    "face_the_sun",
    "mount_horse",
    "horse_gallop",
    "court_silent",
    "never_wild",
    "shadow_fear",
    "turn_around",
    "alexander_reveal",
    "conquer_world",
    "bucephala_city",
]

async def generate_line_async(idx, voice, speak_text, rate, pitch):
    import edge_tts
    raw_mp3 = os.path.join(LINES_DIR, f"raw_line_{idx:02d}.mp3")
    print(f"Generating line {idx:02d} [{voice}] (rate={rate}, pitch={pitch}): {speak_text[:42]}...")
    comm = edge_tts.Communicate(speak_text, voice, rate=rate, pitch=pitch)
    await comm.save(raw_mp3)
    return raw_mp3

async def generate_all_lines():
    print(f"[Edge TTS] Generating {len(LINES)} lines with multi-voice emotional character acting (~57s target)...")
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
                first = max(0, nonzero[0] - int(0.03 * target_sr))
                last = min(len(data), nonzero[-1] + int(0.04 * target_sr))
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
    pub_voice_path = os.path.join(pub_audio_dir, "alexander_voice.wav")
    pub_words_path = os.path.join(pub_audio_dir, "alexander_words.json")

    kit_public_dir = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "alexander")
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

        # Pause between scenes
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
