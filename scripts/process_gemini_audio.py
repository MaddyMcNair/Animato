import os
import json
import wave
import subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_WAV = os.path.join(ROOT, "voice", "batbomb", "gemini_voice.wav")
TIGHT_WAV = os.path.join(ROOT, "voice", "batbomb", "voice_tight.wav")
WORDS_JSON = os.path.join(ROOT, "voice", "batbomb", "words.json")

# The 25 exact script lines
LINES = [
    "A dentist told the president he could bomb Japan with bats.",
    "You see, he's on vacation in New Mexico when the war reaches America.",
    "He's just walked through a cave packed with bats, and he can't stop thinking about two things.",
    "One, a bat can carry about fifteen grams.",
    "Two, bats love hiding in dark little corners, like the attic of a house.",
    "So what if every bat carried a tiny fire bomb?",
    "He writes the president a letter.",
    '"Bombs on bats?" a colonel laughs. "Why not butterflies, Doc?"',
    "But the president reads it and says it sounds wild, but worth a look.",
    "So the dentist gets to work.",
    "First, he drives across the country, trapping thousands of bats.",
    "Then he finds out bats don't like carrying bombs.",
    "So he chills them until they fall asleep, and packs them into trays like ice cube trays.",
    '"You\'re putting bats in the fridge?" the colonel howls.',
    "Then they stack the trays inside a bomb and drop it out of a plane.",
    "Here's the plan. The bomb opens, the bats wake up, and they do what bats always do. Hide in the nearest dark corner.",
    "Under roofs. In attics. Hundreds of tiny fires, all hidden at once.",
    "You know how your cat dives under the bed the second it hears thunder?",
    "Same thing. Except the bed is a wooden house, and the cat is carrying a fire bomb.",
    "Then test day comes. A general drives out to a base in New Mexico to watch.",
    "The bats are armed and ready, and then somebody leaves a door open.",
    "Out they fly, and they do exactly what bats do.",
    "They find the darkest places on the whole base. Under a fuel tank. Inside a hangar. Under a general's car.",
    "Then the tiny bombs go off. The hangar burns down. The general's car burns with it.",
    "The first target America's bat bomb ever hit was America's own base."
]

def load_wav(path):
    with wave.open(path, 'rb') as w:
        sr = w.getframerate()
        n = w.getnframes()
        data = np.frombuffer(w.readframes(n), dtype=np.int32).reshape(-1, 2)
        return data, sr

def save_wav(path, data, sr):
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(3) # 24-bit
        w.setframerate(sr)
        # convert int32 to 24-bit bytes
        raw = data.astype(np.int32)
        # shift right 8 bits for 24-bit
        b24 = np.zeros((len(raw), 2, 3), dtype=np.uint8)
        # little endian
        b24[:, :, 0] = (raw >> 8) & 0xFF
        b24[:, :, 1] = (raw >> 16) & 0xFF
        b24[:, :, 2] = (raw >> 24) & 0xFF
        w.writeframes(b24.tobytes())

def process():
    data, sr = load_wav(SRC_WAV)
    # Energy detection to find voice segments
    # Mono float for analysis
    mono = (data[:, 0].astype(np.float64) + data[:, 1].astype(np.float64)) / (2.0 * 2147483648.0)
    
    # 20ms frames, 10ms hop
    hop = int(sr * 0.01)
    flen = int(sr * 0.02)
    n_frames = (len(mono) - flen) // hop
    
    # Calculate energy
    energy = np.array([np.sqrt(np.mean(mono[i*hop : i*hop + flen]**2)) for i in range(n_frames)])
    # Peak-relative threshold
    thresh = np.max(energy) * 0.025
    voiced = energy > thresh
    
    # Find contiguous speech segments
    segments = []
    in_seg = False
    start = 0
    silence_frames = 0
    min_silence_frames = int(0.25 / 0.01) # 250ms silence between sentences
    
    for i, v in enumerate(voiced):
        if v:
            if not in_seg:
                start = max(0, i - 5) # 50ms pre-roll
                in_seg = True
            silence_frames = 0
        else:
            if in_seg:
                silence_frames += 1
                if silence_frames >= min_silence_frames:
                    end = min(n_frames, i - silence_frames + 5) # 50ms post-roll
                    segments.append((start * hop, end * hop))
                    in_seg = False
    if in_seg:
        segments.append((start * hop, len(mono)))
        
    print(f"Found {len(segments)} voice segments. Script has {len(LINES)} lines.")
    
    # If segments differ slightly from 25, merge short internal pauses
    # Let's inspect segment durations
    print("Segment durations:")
    for idx, (s, e) in enumerate(segments):
        print(f"Seg {idx+1}: {s/sr:.2f}s - {e/sr:.2f}s (dur {(e-s)/sr:.2f}s)")

if __name__ == "__main__":
    process()
