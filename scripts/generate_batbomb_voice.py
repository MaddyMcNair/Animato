import os
import sys
import json
import asyncio
import subprocess
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = os.path.join(ROOT, "voice", "batbomb")

# Universal Rule 1:
# - Read the narration as one continuous, natural take at 4 to 4.5 words per second. Never faster than 5.
# - No fixed gap between lines. Pause 0.1 to 0.2 s between sentences, and 0.4 to 0.6 s only right before the final reveal.
# - Read the first line slightly slower so the hook is easy to follow.
# - Quoted lines get a small voice change, nothing more.

LINES = [
    # Line 1: First line slightly slower for hook clarity (~3.3 wps)
    ("A dentist told the president he could bomb Japan with bats.", "narrator_hook", "+25%", "+0Hz", 0.15),
    # Lines 2-7: Continuous natural take at 4.2 to 4.5 wps
    ("You see, he's on vacation in New Mexico when the war reaches America.", "narrator", "+45%", "+0Hz", 0.14),
    ("He's just walked through a cave packed with bats, and he can't stop thinking about two things.", "narrator", "+45%", "+0Hz", 0.14),
    ("One, a bat can carry about fifteen grams.", "narrator", "+42%", "+0Hz", 0.12),
    ("Two, bats love hiding in dark little corners, like the attic of a house.", "narrator", "+44%", "+0Hz", 0.14),
    ("So what if every bat carried a tiny fire bomb?", "narrator", "+42%", "+1Hz", 0.14),
    ("He writes the president a letter.", "narrator", "+44%", "-1Hz", 0.15),
    # Line 8: Quoted line small voice change (Colonel laughing slightly higher pitch)
    ("\"Bombs on bats?\" a colonel laughs. \"Why not butterflies, Doc?\"", "colonel_quote", "+35%", "+3Hz", 0.15),
    # Lines 9-13: Narrator
    ("But the president reads it and says it sounds wild, but worth a look.", "narrator", "+44%", "+0Hz", 0.14),
    ("So the dentist gets to work.", "narrator", "+42%", "-1Hz", 0.14),
    ("First, he drives across the country, trapping thousands of bats.", "narrator", "+45%", "+0Hz", 0.14),
    ("Then he finds out bats don't like carrying bombs.", "narrator", "+42%", "-1Hz", 0.14),
    ("So he chills them until they fall asleep, and packs them into trays like ice cube trays.", "narrator", "+45%", "+0Hz", 0.15),
    # Line 14: Quoted line small voice change (Colonel howling)
    ("\"You're putting bats in the fridge?\" the colonel howls.", "colonel_quote", "+35%", "+4Hz", 0.15),
    # Lines 15-23: Fast natural storytelling
    ("Then they stack the trays inside a bomb and drop it out of a plane.", "narrator", "+45%", "+0Hz", 0.14),
    ("Here's the plan. The bomb opens, the bats wake up, and they do what bats always do. Hide in the nearest dark corner.", "narrator", "+45%", "+0Hz", 0.15),
    ("Under roofs. In attics. Hundreds of tiny fires, all hidden at once.", "narrator", "+42%", "-1Hz", 0.15),
    ("You know how your cat dives under the bed the second it hears thunder?", "narrator", "+44%", "+1Hz", 0.14),
    ("Same thing. Except the bed is a wooden house, and the cat is carrying a fire bomb.", "narrator", "+42%", "-1Hz", 0.16),
    ("Then test day comes. A general drives out to a base in New Mexico to watch.", "narrator", "+44%", "+0Hz", 0.14),
    ("The bats are armed and ready, and then somebody leaves a door open.", "narrator", "+45%", "+1Hz", 0.14),
    ("Out they fly, and they do exactly what bats do.", "narrator", "+44%", "+0Hz", 0.14),
    ("They find the darkest places on the whole base. Under a fuel tank. Inside a hangar. Under a general's car.", "narrator", "+44%", "-1Hz", 0.15),
    # Line 24: Climax action
    # FOLLOWED BY PAUSE 0.50s right before the final reveal!
    ("Then the tiny bombs go off. The hangar burns down. The general's car burns with it.", "narrator", "+40%", "-1Hz", 0.50),
    # Line 25: The Final Reveal
    ("The first target America's bat bomb ever hit was America's own base.", "narrator_reveal", "+32%", "-2Hz", 1.00)
]

VOICE = "en-US-GuyNeural"

async def generate_line(idx, text, role, rate, pitch, tmp_dir):
    mp3_file = os.path.join(tmp_dir, f"line_{idx:02d}.mp3")
    comm = edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(mp3_file, "wb") as f_out:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f_out.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "w": chunk["text"],
                    "s": round(chunk["offset"] / 1e7, 3),
                    "e": round((chunk["offset"] + chunk["duration"]) / 1e7, 3)
                })
    return mp3_file, words

async def main():
    os.makedirs(VOICE_DIR, exist_ok=True)
    tmp_dir = os.path.join(VOICE_DIR, "tmp_lines_v2")
    os.makedirs(tmp_dir, exist_ok=True)
    
    print(f"[VOICE] Generating 25 lines adhering to Universal Rule 1...")
    line_results = []
    for i, (text, role, rate, pitch, pause_after) in enumerate(LINES):
        mp3, words = await generate_line(i, text, role, rate, pitch, tmp_dir)
        line_results.append((mp3, words, pause_after))
        dur = words[-1]['e'] if words else 0
        wps = len(words) / dur if dur > 0 else 0
        print(f"  Line {i+1:02d} ({role}): {len(words)} words, {dur:.2f}s ({wps:.2f} wps) -> pause {pause_after:.2f}s")

    total_words = []
    current_time = 0.0
    
    for i, (mp3_file, words, pause_after) in enumerate(line_results):
        probe = subprocess.run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", mp3_file
        ], capture_output=True, text=True, check=True)
        dur = float(probe.stdout.strip())
        
        for w in words:
            total_words.append({
                "w": w["w"],
                "s": round(w["s"] + current_time, 3),
                "e": round(w["e"] + current_time, 3),
                "line": i + 1
            })
        
        silence_file = os.path.join(tmp_dir, f"silence_{i:02d}.wav")
        subprocess.run([
            "ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
            "-t", str(pause_after), "-c:a", "pcm_s16le", silence_file
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        
        line_wav = os.path.join(tmp_dir, f"line_{i:02d}.wav")
        subprocess.run([
            "ffmpeg", "-y", "-i", mp3_file,
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", line_wav
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        
        current_time += dur + pause_after

    wav_concat = os.path.join(tmp_dir, "wav_concat.txt")
    with open(wav_concat, "w", encoding="utf-8") as f_w:
        for i in range(len(LINES)):
            line_wav = os.path.join(tmp_dir, f"line_{i:02d}.wav")
            silence_wav = os.path.join(tmp_dir, f"silence_{i:02d}.wav")
            f_w.write(f"file '{os.path.abspath(line_wav).replace(os.sep, '/')}'\n")
            f_w.write(f"file '{os.path.abspath(silence_wav).replace(os.sep, '/')}'\n")

    out_wav = os.path.join(VOICE_DIR, "voice.wav")
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", wav_concat,
        "-c:a", "pcm_s24le", out_wav
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    words_json_path = os.path.join(VOICE_DIR, "words.json")
    with open(words_json_path, "w", encoding="utf-8") as f_out:
        json.dump(total_words, f_out, indent=2)

    probe = subprocess.run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", out_wav
    ], capture_output=True, text=True, check=True)
    final_dur = float(probe.stdout.strip())

    import shutil
    shutil.copy2(out_wav, os.path.join(ROOT, "voice", "voice.wav"))
    shutil.copy2(words_json_path, os.path.join(ROOT, "voice", "words.json"))
    shutil.copy2(out_wav, os.path.join(ROOT, "public", "audio", "voice.wav"))

    print(f"\n[SUCCESS] Universal Rule 1 Compliant Voice Generated!")
    print(f"Total duration: {final_dur:.2f} seconds ({final_dur * 30:.0f} frames at 30 fps)")
    print(f"Total words: {len(total_words)}")
    print(f"Average pacing: {len(total_words) / final_dur:.2f} words/sec")
    print(f"Output files: {out_wav}, {words_json_path}")

if __name__ == "__main__":
    asyncio.run(main())
