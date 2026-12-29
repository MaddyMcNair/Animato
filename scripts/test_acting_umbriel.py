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

# Test with conversational acting instruction
prompt = """Read the following lines as an engaging, comedic story narrator. Use lively inflection, dynamic pacing, warm conversational charm, and deadpan comedic timing on the punchlines. Do not read the bracketed instructions, just perform the dialogue:

He marched eighty soldiers into a war, suffered zero casualties, and came back with eighty-one because they made a friend.
"""

resp = client.models.generate_content(
    model="gemini-3.8-flash-tts",
    contents=prompt,
    config=config
)
data = resp.candidates[0].content.parts[0].inline_data.data
print(f"Generated {len(data)} bytes of emotional audio with Umbriel!")
with open("test_emotional_umbriel.wav", "wb") as f:
    f.write(data)
