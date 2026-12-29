import os
os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
import json
import whisper

WAV_PATH = os.path.abspath(r"c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code\public\liechtenstein\gemini_voice.wav")

print("Loading Whisper base model...")
model = whisper.load_model("base")
print("Transcribing with word timestamps...")
result = model.transcribe(WAV_PATH, word_timestamps=True)

print("Transcription segments:")
for idx, seg in enumerate(result["segments"]):
    print(f"Seg {idx+1:02d} [{seg['start']:.2f}s -> {seg['end']:.2f}s]: {seg['text']}")

out_json = os.path.join(os.path.dirname(WAV_PATH), "whisper_raw.json")
with open(out_json, "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2)
print("Saved whisper_raw.json!")
