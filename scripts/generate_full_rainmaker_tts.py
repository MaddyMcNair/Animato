import os
import time
import subprocess
from google import genai
from google.genai import types

API_KEY = os.environ.get("GEMINI_API_KEY", "AQ.Ab8RN6IRToPftO-gYuD-VTmunOSrJrF6O3DQEkk1SoAhjPZwTQ")
client = genai.Client(api_key=API_KEY)

OUT_DIR = os.path.abspath(r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code\public\rainmaker")
os.makedirs(OUT_DIR, exist_ok=True)

FULL_SCRIPT = """In nineteen sixteen, San Diego was in the middle of a brutal, bone-dry drought.
Their reservoirs were completely empty, their crops were dying, and the city council was desperate.
Enter Charles Hatfield, a sewing-machine salesman who claimed he had a secret chemical formula that could pull rain from the sky.
He marched into city hall with a simple deal. Pay me ten thousand dollars when I fill your giant Morena reservoir to the brim.
The city signed the contract, and Hatfield built a twenty-foot wooden tower in the mountains, boiling mysterious toxic chemicals into the clouds.
At first, the townsfolk laughed at him, but then the sky turned pitch black.
It didn't just rain. It poured for twenty-nine straight days without stopping.
Rivers overflowed, bridges were washed away, and the Lower Otay Dam cracked wide open, unleashing a wall of water.
Downtown San Diego was completely submerged, and citizens were literally rowing wooden boats down the streets past floating cars.
When the sun finally came out, Hatfield proudly strolled into city hall to collect his ten thousand dollar paycheck.
But the mayor handed him a three-point-five million dollar lawsuit for all the flood damage, and Hatfield ran for his life."""

config = types.GenerateContentConfig(
    response_modalities=["AUDIO"],
    speech_config={
        "voice_config": {
            "prebuilt_voice_config": {
                "voice_name": "Umbriel"
            }
        }
    }
)

print("Synthesizing full Rainmaker script in a single API call with Google TTS Umbriel...")
models_to_try = ["gemini-3.8-flash-tts", "gemini-2.5-flash-tts", "gemini-3.1-flash-tts-preview"]
resp = None

for m in models_to_try:
    try:
        print(f"Trying model '{m}'...")
        resp = client.models.generate_content(
            model=m,
            contents=FULL_SCRIPT,
            config=config
        )
        print(f"Success with {m}!")
        break
    except Exception as e:
        print(f"Failed with {m}: {e}")
        time.sleep(2)

if resp is None:
    raise RuntimeError("Failed to generate speech with all models.")

raw_data = resp.candidates[0].content.parts[0].inline_data.data
raw_wav = os.path.join(OUT_DIR, "raw_full.wav")
with open(raw_wav, "wb") as f:
    f.write(raw_data)
print(f"Received {len(raw_data)} bytes of raw audio.")

# Resample to 48kHz mono 16-bit PCM for clean alignment
final_wav = os.path.join(OUT_DIR, "gemini_voice.wav")
cmd = [
    "ffmpeg", "-y", "-i", raw_wav,
    "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
    final_wav
]
subprocess.run(cmd, check=True)
print(f"Master full voice track saved to {final_wav}")
