import os
import json
import subprocess
from google import genai
from google.genai import types

API_KEY = os.environ.get("GEMINI_API_KEY", "AQ.Ab8RN6IRToPftO-gYuD-VTmunOSrJrF6O3DQEkk1SoAhjPZwTQ")
client = genai.Client(api_key=API_KEY)

OUT_DIR = os.path.abspath(r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code\public\liechtenstein")
os.makedirs(OUT_DIR, exist_ok=True)
RAW_DIR = os.path.join(OUT_DIR, "raw_lines")
os.makedirs(RAW_DIR, exist_ok=True)

# 14 distinct sentence-scenes with strong hook and punchy comedic pacing
LINES = [
    (1, "cross_planet", "He marched eighty soldiers into a war, suffered zero casualties, and came back with eighty-one because they made a friend."),
    (2, "mobilization", "In eighteen sixty-six, the tiny country of Liechtenstein was ordered to send an army to war."),
    (3, "inspection", "So the prince gathered their entire national defense force. Literally eighty guys in green coats."),
    (4, "mountain_pass", "They marched up into the high Alps, ordered to guard a mountain pass against the Italian army."),
    (5, "no_italians", "There was just one small problem. The Italians never showed up."),
    (6, "no_shots", "Not a single shot was fired. Not a single enemy was ever spotted."),
    (7, "camping_trip", "So instead of fighting, they turned the war into a six-week camping trip."),
    (8, "beer_cards", "Every afternoon, they roasted sausages, played cards in the grass, and drank cold beer in the mountain sun."),
    (9, "austrian_officer", "An Austrian liaison officer sent to watch them thought they were the greatest squad on planet Earth."),
    (10, "pack_up", "When the war finally ended, the squad packed up their camp to march home."),
    (11, "tag_along", "The Austrian officer asked if he could tag along. They said, sure, why not?"),
    (12, "triumphant_return", "So eighty men marched out, and eighty-one men marched back into the capital."),
    (13, "casualty_math", "That's an official casualty rate of negative one point two percent."),
    (14, "abolished_army", "And right after, Liechtenstein abolished its army forever, because you can't improve on perfection.")
]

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

print(f"Synthesizing {len(LINES)} lines using Google TTS Umbriel (gemini-3.8-flash-tts)...")
for idx, key, text in LINES:
    out_file = os.path.join(RAW_DIR, f"line_{idx:02d}_{key}.wav")
    print(f"[{idx:02d}/{len(LINES)}] Generating: '{text[:45]}...'")
    resp = client.models.generate_content(
        model="gemini-3.8-flash-tts",
        contents=text,
        config=config
    )
    raw_data = resp.candidates[0].content.parts[0].inline_data.data
    raw_tmp = out_file + ".tmp.wav"
    with open(raw_tmp, "wb") as f:
        f.write(raw_data)
    
    # Resample to 48kHz mono 16-bit PCM for clean audio pipeline
    cmd = [
        "ffmpeg", "-y", "-i", raw_tmp,
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
        out_file
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if os.path.exists(raw_tmp):
        os.remove(raw_tmp)
    print(f"  -> Saved {out_file}")

print("ALL LINES SYNTHESIZED SUCCESSFULLY WITH GOOGLE TTS UMBRIEL!")
