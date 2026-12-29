import os
os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
import whisper
import json

print("Loading Whisper model...")
model = whisper.load_model("base")
print("Transcribing out/test_pigwar.wav with word timestamps...")
result = model.transcribe("out/test_pigwar.wav", word_timestamps=True)

with open("out/whisper_pigwar.json", "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2)

print(f"Transcribed {len(result['segments'])} segments:")
for s in result["segments"]:
    print(f"{s['start']:5.2f}s - {s['end']:5.2f}s: {s['text']}")
