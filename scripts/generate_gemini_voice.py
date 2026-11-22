import os
import json
import wave
import subprocess
import numpy as np
from google import genai
from google.genai import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API_KEY = "AQ.Ab8RN6IRToPftO-gYuD-VTmunOSrJrF6O3DQEkk1SoAhjPZwTQ"
VOICE_NAME = "Puck"
OUT_DIR = os.path.join(ROOT, "voice", "gemini")
os.makedirs(OUT_DIR, exist_ok=True)

# 25 Exact Script Lines with contextual emotion and timing pauses
LINES = [
    (1, "A dentist told the president he could bomb Japan with bats.", 0.25),
    (2, "You see, he's on vacation in New Mexico when the war reaches America.", 0.20),
    (3, "He's just walked through a cave packed with bats, and he can't stop thinking about two things.", 0.20),
    (4, "One, a bat can carry about fifteen grams.", 0.18),
    (5, "Two, bats love hiding in dark little corners, like the attic of a house.", 0.20),
    (6, "So what if every bat carried a tiny fire bomb?", 0.22),
    (7, "He writes the president a letter.", 0.20),
    (8, '"Bombs on bats?" a colonel laughs. "Why not butterflies, Doc?"', 0.25),
    (9, "But the president reads it and says it sounds wild, but worth a look.", 0.20),
    (10, "So the dentist gets to work.", 0.20),
    (11, "First, he drives across the country, trapping thousands of bats.", 0.20),
    (12, "Then he finds out bats don't like carrying bombs.", 0.20),
    (13, "So he chills them until they fall asleep, and packs them into trays like ice cube trays.", 0.22),
    (14, '"You\'re putting bats in the fridge?" the colonel howls.', 0.25),
    (15, "Then they stack the trays inside a bomb and drop it out of a plane.", 0.22),
    (16, "Here's the plan. The bomb opens, the bats wake up, and they do what bats always do. Hide in the nearest dark corner.", 0.22),
    (17, "Under roofs. In attics. Hundreds of tiny fires, all hidden at once.", 0.25),
    (18, "You know how your cat dives under the bed the second it hears thunder?", 0.20),
    (19, "Same thing. Except the bed is a wooden house, and the cat is carrying a fire bomb.", 0.25),
    (20, "Then test day comes. A general drives out to a base in New Mexico to watch.", 0.20),
    (21, "The bats are armed and ready, and then somebody leaves a door open.", 0.22),
    (22, "Out they fly, and they do exactly what bats do.", 0.20),
    (23, "They find the darkest places on the whole base. Under a fuel tank. Inside a hangar. Under a general's car.", 0.25),
    (24, "Then the tiny bombs go off. The hangar burns down. The general's car burns with it.", 0.60), # dramatic pause before reveal!
    (25, "The first target America's bat bomb ever hit was America's own base.", 1.00) # hold 1s at end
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

def generate_all_lines():
    line_files = []
    print(f"[Gemini TTS] Generating 25 lines using voice '{VOICE_NAME}'...")
    
    for idx, text, pause in LINES:
        out_wav = os.path.join(OUT_DIR, f"line_{idx:02d}.wav")
        if not os.path.exists(out_wav) or os.path.getsize(out_wav) < 1000:
            print(f"Generating line {idx:02d}: {text[:40]}...")
            resp = client.models.generate_content(
                model="gemini-3.8-flash-tts",
                contents=text,
                config=config
            )
            raw_data = resp.candidates[0].content.parts[0].inline_data.data
            with open(out_wav, "wb") as f:
                f.write(raw_data)
        line_files.append((idx, text, out_wav, pause))
    
    return line_files

if __name__ == "__main__":
    generate_all_lines()
