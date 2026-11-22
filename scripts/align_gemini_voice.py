import os
import json
import re
import numpy as np
import scipy.io.wavfile as wavfile
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WAV_PATH = os.path.join(ROOT, "voice", "batbomb", "gemini_voice.wav")
OUT_WAV = os.path.join(ROOT, "voice", "batbomb", "voice.wav")
PUB_WAV = os.path.join(ROOT, "public", "audio", "voice.wav")
WORDS_JSON = os.path.join(ROOT, "voice", "batbomb", "words.json")
PUB_WORDS = os.path.join(ROOT, "public", "audio", "words.json")

LINES = [
    "A dentist told the president he could bomb Japan with bats.",
    "You see, he's on vacation in New Mexico when the war reaches America.",
    "He's just walked through a cave packed with bats, and he can't stop thinking about two things.",
    "One, a bat can carry about fifteen grams.",
    "Two, bats love hiding in dark little corners, like the attic of a house.",
    "So what if every bat carried a tiny fire bomb?",
    "He writes the president a letter.",
    '"Bombs on bats?" a colonel laughs. "Why not butterflies, Doc?"',
    "But the president reads it and says it sounds wild, but worth a look.",
    "So the dentist gets to work.",
    "First, he drives across the country, trapping thousands of bats.",
    "Then he finds out bats don't like carrying bombs.",
    "So he chills them until they fall asleep, and packs them into trays like ice cube trays.",
    '"You\'re putting bats in the fridge?" the colonel howls.',
    "Then they stack the trays inside a bomb and drop it out of a plane.",
    "Here's the plan. The bomb opens, the bats wake up, and they do what bats always do. Hide in the nearest dark corner.",
    "Under roofs. In attics. Hundreds of tiny fires, all hidden at once.",
    "You know how your cat dives under the bed the second it hears thunder?",
    "Same thing. Except the bed is a wooden house, and the cat is carrying a fire bomb.",
    "Then test day comes. A general drives out to a base in New Mexico to watch.",
    "The bats are armed and ready, and then somebody leaves a door open.",
    "Out they fly, and they do exactly what bats do.",
    "They find the darkest places on the whole base. Under a fuel tank. Inside a hangar. Under a general's car.",
    "Then the tiny bombs go off. The hangar burns down. The general's car burns with it.",
    "The first target America's bat bomb ever hit was America's own base."
]

def get_silences():
    cmd = ["ffmpeg", "-i", WAV_PATH, "-af", "silencedetect=n=-35dB:d=0.28", "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    starts = []
    ends = []
    for line in res.stderr.splitlines():
        if "silence_start:" in line:
            starts.append(float(line.split("silence_start:")[1].strip()))
        elif "silence_end:" in line:
            part = line.split("silence_end:")[1].split("|")[0].strip()
            ends.append(float(part))
    silences = []
    for s, e in zip(starts, ends):
        silences.append((s, e))
    return silences

silences = get_silences()
print(f"Detected {len(silences)} silence regions.")
for idx, (s, e) in enumerate(silences):
    print(f"Silence {idx+1}: {s:.3f}s to {e:.3f}s (dur {e-s:.3f}s)")
