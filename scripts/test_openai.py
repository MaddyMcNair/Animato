import os
import requests

api_key = os.environ.get("OPENAI_API_KEY")
print("Has API key:", bool(api_key), "length:", len(api_key) if api_key else 0)

# Quick test OpenAI TTS endpoint
headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json"
}
data = {
    "model": "tts-1-hd",
    "input": "A twelve-year-old bet a king he could ride the horse nobody could.",
    "voice": "onyx"
}
try:
    resp = requests.post("https://api.openai.com/v1/audio/speech", headers=headers, json=data, timeout=15)
    print("Response status:", resp.status_code)
    if resp.status_code == 200:
        with open("scripts/test_openai_tts.mp3", "wb") as f:
            f.write(resp.content)
        print("Success! Generated test_openai_tts.mp3, size:", len(resp.content))
    else:
        print("Error response:", resp.text)
except Exception as e:
    print("Exception:", e)
