import os
import subprocess
import json

WAV_PATH = os.path.abspath(r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code\public\liechtenstein\gemini_voice.wav")

cmd = ["ffmpeg", "-i", WAV_PATH, "-af", "silencedetect=n=-28dB:d=0.25", "-f", "null", "-"]
res = subprocess.run(cmd, capture_output=True, text=True)

starts = []
ends = []
for line in res.stderr.splitlines():
    if "silence_start:" in line:
        starts.append(float(line.split("silence_start:")[1].strip()))
    elif "silence_end:" in line:
        part = line.split("silence_end:")[1].split("|")[0].strip()
        ends.append(float(part))

print(f"Detected {len(starts)} silence starts and {len(ends)} silence ends.")
for idx, (s, e) in enumerate(zip(starts, ends)):
    print(f"Silence {idx+1:02d}: {s:.2f}s -> {e:.2f}s (dur: {e-s:.2f}s)")
