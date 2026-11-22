import os
import sys
import json
import asyncio
import argparse
import subprocess
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = os.path.join(ROOT, "voice")
DEFAULT_SCRIPT_PATH = os.path.join(ROOT, "SCRIPT.md")
# en-US-GuyNeural is energetic, conversational, and has expressive vocal inflections (feelings, excitement, shock)
DEFAULT_VOICE = "en-US-GuyNeural"
DEFAULT_RATE = "+10%"

def extract_script(path):
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()
    if "---" in content:
        body = content.split("---", 1)[1].strip()
    else:
        body = content.strip()
    lines = [l.strip() for l in body.splitlines() if l.strip() and not l.startswith("#")]
    return " ".join(lines)

async def generate(script_text, voice_name=DEFAULT_VOICE, rate=DEFAULT_RATE, pitch="+0Hz", out_dir=VOICE_DIR):
    os.makedirs(out_dir, exist_ok=True)
    print(f"[voice] Reading script: {len(script_text.split())} words using voice '{voice_name}' (rate={rate}, pitch={pitch})...")
    
    mp3_path = os.path.join(out_dir, "voice.mp3")
    wav_path = os.path.join(out_dir, "voice.wav")
    words_path = os.path.join(out_dir, "words.json")
    
    communicate = edge_tts.Communicate(script_text, voice_name, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    
    with open(mp3_path, "wb") as f_out:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f_out.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "w": chunk["text"],
                    "s": round(chunk["offset"] / 1e7, 3),
                    "e": round((chunk["offset"] + chunk["duration"]) / 1e7, 3)
                })
    
    print(f"[voice] Saved {mp3_path} ({len(words)} words tracked)")
    
    # Write words.json
    with open(words_path, "w", encoding="utf-8") as f:
        json.dump(words, f, indent=2)
    print(f"[voice] Saved {words_path}")
    
    # Convert MP3 to 48kHz stereo 24-bit WAV using ffmpeg
    cmd = [
        "ffmpeg", "-y", "-i", mp3_path,
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le",
        wav_path
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    duration = words[-1]["e"] if words else 0
    words_per_sec = len(words) / duration if duration > 0 else 0
    print(f"[voice] Saved {wav_path} (Duration: {duration:.2f}s, {words_per_sec:.2f} words/s)")
    return wav_path, words_path

def main():
    parser = argparse.ArgumentParser(description="Generate expressive voiceover with word timestamps.")
    parser.add_argument("--script", default=DEFAULT_SCRIPT_PATH, help="Path to script markdown or text file")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help="TTS voice name (e.g. en-US-GuyNeural, en-US-EricNeural)")
    parser.add_argument("--rate", default=DEFAULT_RATE, help="Speech rate (e.g. +10%, +15%)")
    parser.add_argument("--pitch", default="+0Hz", help="Pitch shift (e.g. +2Hz, -2Hz)")
    parser.add_argument("--out", default=VOICE_DIR, help="Output directory")
    args = parser.parse_args()

    text = extract_script(args.script)
    asyncio.run(generate(text, voice_name=args.voice, rate=args.rate, pitch=args.pitch, out_dir=args.out))

if __name__ == "__main__":
    main()
