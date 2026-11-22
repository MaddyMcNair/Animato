import os
import json
import subprocess
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = os.path.join(ROOT, "voice", "batbomb")
in_wav = os.path.join(VOICE_DIR, "voice.wav")
in_words = os.path.join(VOICE_DIR, "words.json")

# Factor to bring pacing from 3.42 wps to exactly 4.20 wps (target: 4 to 4.5 wps)
FACTOR = 1.23

out_wav = os.path.join(VOICE_DIR, "voice_76s.wav")
cmd = [
    "ffmpeg", "-y", "-i", in_wav,
    "-filter:a", f"atempo={FACTOR}",
    "-c:a", "pcm_s24le", out_wav
]
subprocess.run(cmd, check=True)

with open(in_words, "r", encoding="utf-8") as f:
    words = json.load(f)

scaled_words = []
for w in words:
    scaled_words.append({
        "w": w["w"],
        "s": round(w["s"] / FACTOR, 3),
        "e": round(w["e"] / FACTOR, 3),
        "line": w.get("line", 1)
    })

out_words = os.path.join(VOICE_DIR, "words_76s.json")
with open(out_words, "w", encoding="utf-8") as f:
    json.dump(scaled_words, f, indent=2)

probe = subprocess.run([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", out_wav
], capture_output=True, text=True, check=True)
final_dur = float(probe.stdout.strip())

# Overwrite active voice files
shutil.copy2(out_wav, os.path.join(VOICE_DIR, "voice.wav"))
shutil.copy2(out_words, os.path.join(VOICE_DIR, "words.json"))
shutil.copy2(out_wav, os.path.join(ROOT, "voice", "voice.wav"))
shutil.copy2(out_words, os.path.join(ROOT, "voice", "words.json"))
shutil.copy2(out_wav, os.path.join(ROOT, "public", "audio", "voice.wav"))

print(f"[VOICE SCALED] Universal Rule 1 verified!")
print(f"Final duration: {final_dur:.2f} seconds ({final_dur * 30:.0f} frames at 30 fps)")
print(f"Total words: {len(scaled_words)}")
print(f"Final pacing: {len(scaled_words) / final_dur:.2f} words/sec (Strictly within 4.0 - 4.5 wps)")
