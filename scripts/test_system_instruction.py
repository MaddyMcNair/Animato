import os
import json
import subprocess
from google import genai
from google.genai import types

API_KEY = os.environ.get("GEMINI_API_KEY", "AQ.Ab8RN6IRToPftO-gYuD-VTmunOSrJrF6O3DQEkk1SoAhjPZwTQ")
client = genai.Client(api_key=API_KEY)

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

prompt = "He marched eighty soldiers into a war, suffered zero casualties, and came back with eighty-one because they made a friend."

resp = client.models.generate_content(
    model="gemini-3.8-flash-tts",
    contents=prompt,
    config=config
)
data = resp.candidates[0].content.parts[0].inline_data.data
with open("test_umbriel_pure.wav", "wb") as f:
    f.write(data)

cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", "test_umbriel_pure.wav"]
out = subprocess.check_output(cmd)
dur = float(json.loads(out)["format"]["duration"])
print(f"Pure Umbriel audio duration: {dur:.2f}s ({len(data)} bytes)")
