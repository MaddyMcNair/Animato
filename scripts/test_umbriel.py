import os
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

for model in ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"]:
    try:
        print(f"Testing {model} with voice Umbriel...")
        resp = client.models.generate_content(
            model=model,
            contents=prompt,
            config=config
        )
        data = resp.candidates[0].content.parts[0].inline_data.data
        print(f"SUCCESS with {model}! Generated {len(data)} bytes of audio.")
        with open(f"{model.replace('/', '_')}_umbriel.wav", "wb") as f:
            f.write(data)
        break
    except Exception as e:
        print(f"Failed {model}:", e)
