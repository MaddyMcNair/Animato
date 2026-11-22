import os
import json
import wave
import subprocess
from google import genai
from google.genai import types

API_KEY = "AQ.Ab8RN6IRToPftO-gYuD-VTmunOSrJrF6O3DQEkk1SoAhjPZwTQ"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "voice", "batbomb")
os.makedirs(OUT_DIR, exist_ok=True)

FULL_SCRIPT = """A dentist told the president he could bomb Japan with bats.
You see, he's on vacation in New Mexico when the war reaches America.
He's just walked through a cave packed with bats, and he can't stop thinking about two things.
One, a bat can carry about fifteen grams.
Two, bats love hiding in dark little corners, like the attic of a house.
So what if every bat carried a tiny fire bomb?
He writes the president a letter.
"Bombs on bats?" a colonel laughs. "Why not butterflies, Doc?"
But the president reads it and says it sounds wild, but worth a look.
So the dentist gets to work.
First, he drives across the country, trapping thousands of bats.
Then he finds out bats don't like carrying bombs.
So he chills them until they fall asleep, and packs them into trays like ice cube trays.
"You're putting bats in the fridge?" the colonel howls.
Then they stack the trays inside a bomb and drop it out of a plane.
Here's the plan. The bomb opens, the bats wake up, and they do what bats always do. Hide in the nearest dark corner.
Under roofs. In attics. Hundreds of tiny fires, all hidden at once.
You know how your cat dives under the bed the second it hears thunder?
Same thing. Except the bed is a wooden house, and the cat is carrying a fire bomb.
Then test day comes. A general drives out to a base in New Mexico to watch.
The bats are armed and ready, and then somebody leaves a door open.
Out they fly, and they do exactly what bats do.
They find the darkest places on the whole base. Under a fuel tank. Inside a hangar. Under a general's car.
Then the tiny bombs go off. The hangar burns down. The general's car burns with it.
The first target America's bat bomb ever hit was America's own base."""

def generate():
    client = genai.Client(api_key=API_KEY)
    config = types.GenerateContentConfig(
        response_modalities=["AUDIO"],
        speech_config={
            "voice_config": {
                "prebuilt_voice_config": {
                    "voice_name": "Puck"
                }
            }
        }
    )
    
    print("Calling gemini-3.1-flash-tts-preview with full script...")
    resp = client.models.generate_content(
        model="gemini-3.1-flash-tts-preview",
        contents=FULL_SCRIPT,
        config=config
    )
    
    raw_wav = os.path.join(OUT_DIR, "gemini_raw.wav")
    final_wav = os.path.join(OUT_DIR, "gemini_voice.wav")
    
    data = resp.candidates[0].content.parts[0].inline_data.data
    with open(raw_wav, "wb") as f:
        f.write(data)
    print(f"Saved raw audio: {len(data)} bytes ({raw_wav})")
    
    # Convert/resample to 48kHz stereo 24-bit PCM
    cmd = [
        "ffmpeg", "-y", "-i", raw_wav,
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le",
        final_wav
    ]
    subprocess.run(cmd, check=True)
    print(f"Converted to {final_wav}")
    
    # Check duration
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", final_wav
    ])
    dur = float(json.loads(out)["format"]["duration"])
    words = len(FULL_SCRIPT.split())
    wps = words / dur
    print(f"Total duration: {dur:.2f}s | Words: {words} | Pacing: {wps:.2f} words/sec")

if __name__ == "__main__":
    generate()
