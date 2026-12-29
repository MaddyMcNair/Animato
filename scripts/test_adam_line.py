import urllib.request
import json
import os
import wave
import subprocess

api_key = "sk_a28efb4724cf3ede67abdf968de0cc60e0aaec6bb5e1e77e"
voice_id = "pNInz6obpgDQGcFmaJgB" # Adam

text = "If the Sun vanished right now, you'd keep tanning for eight minutes."
payload = json.dumps({
    "text": text,
    "model_id": "eleven_multilingual_v2",
    "voice_settings": {
        "stability": 0.45,
        "similarity_boost": 0.80,
        "style": 0.15,
        "use_speaker_boost": True
    }
}).encode("utf-8")

req = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
    data=payload,
    headers={"xi-api-key": api_key, "Content-Type": "application/json"}
)

os.makedirs("voice/sun/test_adam", exist_ok=True)
mp3_path = "voice/sun/test_adam/test_line_01.mp3"
with urllib.request.urlopen(req) as resp:
    cost = resp.headers.get("character-cost", len(text))
    print(f"Line 1 generated! Character cost: {cost}")
    with open(mp3_path, "wb") as f:
        f.write(resp.read())

wav_path = "voice/sun/test_adam/test_line_01.wav"
subprocess.run(["ffmpeg", "-y", "-i", mp3_path, "-ar", "48000", "-ac", "2", wav_path], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

with wave.open(wav_path, "rb") as wf:
    dur = wf.getnframes() / wf.getframerate()
    print(f"Audio duration: {dur:.2f}s")
