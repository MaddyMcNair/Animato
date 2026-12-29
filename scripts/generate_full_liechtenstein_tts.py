import os
import time
import subprocess
from google import genai
from google.genai import types

API_KEY = os.environ.get("GEMINI_API_KEY", "AQ.Ab8RN6IRToPftO-gYuD-VTmunOSrJrF6O3DQEkk1SoAhjPZwTQ")
client = genai.Client(api_key=API_KEY)

OUT_DIR = os.path.abspath(r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code\public\liechtenstein")
os.makedirs(OUT_DIR, exist_ok=True)

FULL_SCRIPT = """He marched eighty soldiers into a war, suffered zero casualties, and came back with eighty-one because they made a friend.
In eighteen sixty-six, the tiny country of Liechtenstein was ordered to send an army to war.
So the prince gathered their entire national defense force. Literally eighty guys in green coats.
They marched up into the high Alps, ordered to guard a mountain pass against the Italian army.
There was just one small problem. The Italians never showed up.
Not a single shot was fired. Not a single enemy was ever spotted.
So instead of fighting, they turned the war into a six-week camping trip.
Every afternoon, they roasted sausages, played cards in the grass, and drank cold beer in the mountain sun.
An Austrian liaison officer sent to watch them thought they were the greatest squad on planet Earth.
When the war finally ended, the squad packed up their camp to march home.
The Austrian officer asked if he could tag along. They said, sure, why not?
So eighty men marched out, and eighty-one men marched back into the capital.
That's an official casualty rate of negative one point two percent.
And right after, Liechtenstein abolished its army forever, because you can't improve on perfection."""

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

print("Synthesizing full Liechtenstein script in a single API call with Google TTS Umbriel...")
# Add a 15-second safety buffer to ensure the 60s per-minute quota bucket is completely refreshed
time.sleep(15)

resp = client.models.generate_content(
    model="gemini-3.8-flash-tts",
    contents=FULL_SCRIPT,
    config=config
)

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
