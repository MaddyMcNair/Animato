import os
import json
import io
import re
import numpy as np
import scipy.io.wavfile as wavfile
import speech_recognition as sr
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_WAV = os.path.join(ROOT, "voice", "batbomb", "gemini_voice.wav")
OUT_WAV = os.path.join(ROOT, "voice", "batbomb", "voice.wav")
PUB_WAV = os.path.join(ROOT, "public", "audio", "voice.wav")
WORDS_JSON = os.path.join(ROOT, "voice", "batbomb", "words.json")
PUB_WORDS = os.path.join(ROOT, "public", "audio", "words.json")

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

def clean_word(w):
    return re.sub(r'[^a-zA-Z0-9]', '', w).lower()

def main():
    sr_val, data = wavfile.read(SRC_WAV)
    total_dur = len(data) / sr_val
    print(f"Loaded {SRC_WAV}: {total_dur:.2f}s @ {sr_val}Hz")

    # Detect all silences using ffmpeg
    cmd = ["ffmpeg", "-i", SRC_WAV, "-af", "silencedetect=n=-35dB:d=0.25", "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    starts = []
    ends = []
    for line in res.stderr.splitlines():
        if "silence_start:" in line:
            starts.append(float(line.split("silence_start:")[1].strip()))
        elif "silence_end:" in line:
            part = line.split("silence_end:")[1].split("|")[0].strip()
            ends.append(float(part))
    
    # Sound chunks: from end of previous silence to start of current silence
    chunks = []
    prev_end = 0.0
    for s_start, s_end in zip(starts, ends):
        if s_start > prev_end + 0.1:
            chunks.append((prev_end, s_start))
        prev_end = s_end
    if prev_end < total_dur - 0.1:
        chunks.append((prev_end, total_dur))

    print(f"Identified {len(chunks)} speech chunks.")

    # Transcribe each chunk to match to lines
    r = sr.Recognizer()
    chunk_transcripts = []
    for idx, (cs, ce) in enumerate(chunks):
        c_data = data[int(cs * sr_val):int(ce * sr_val)]
        bio = io.BytesIO()
        wavfile.write(bio, sr_val, c_data)
        bio.seek(0)
        try:
            with sr.AudioFile(bio) as src:
                txt = r.recognize_google(r.record(src))
        except Exception:
            txt = ""
        chunk_transcripts.append(txt)
        print(f"Chunk {idx:02d} ({cs:.2f}s - {ce:.2f}s): {txt[:50]}")

    # Now group chunks into the 25 lines by matching transcript keywords
    line_chunks = [[] for _ in range(25)]
    current_line = 0

    for c_idx, txt in enumerate(chunk_transcripts):
        words_in_chunk = set(clean_word(w) for w in txt.split() if len(clean_word(w)) > 2)
        # Check current line vs next line
        curr_line_words = set(clean_word(w) for w in LINES[current_line].split() if len(clean_word(w)) > 2)
        next_line_words = set(clean_word(w) for w in LINES[min(24, current_line + 1)].split() if len(clean_word(w)) > 2)

        match_curr = len(words_in_chunk.intersection(curr_line_words))
        match_next = len(words_in_chunk.intersection(next_line_words))

        # If next line matches significantly better and curr line already has chunks, advance
        if current_line < 24 and match_next > match_curr and len(line_chunks[current_line]) > 0:
            current_line += 1
        elif current_line < 24 and match_next >= 2 and match_curr <= 1 and len(line_chunks[current_line]) > 0:
            current_line += 1
        
        line_chunks[current_line].append(c_idx)

    # Validate that every line got at least one chunk (fallback sequential if needed)
    print("\n--- LINE TO CHUNK MAPPING ---")
    line_spans = []
    for l_idx, c_indices in enumerate(line_chunks):
        if not c_indices:
            print(f"WARNING: Line {l_idx+1} had no mapped chunks!")
            # Fallback borrow from previous or next
            prev_end = line_spans[-1][1] if line_spans else 0.0
            line_spans.append((prev_end, prev_end + 1.0))
        else:
            t_start = chunks[c_indices[0]][0]
            t_end = chunks[c_indices[-1]][1]
            line_spans.append((t_start, t_end))
            print(f"Line {l_idx+1:02d} ({t_end - t_start:.2f}s): {LINES[l_idx][:45]}...")

    # Now reconstruct audio with tightened pauses (0.20s between sentences, 0.55s before line 25)
    out_audio_parts = []
    word_timings = []
    curr_time_s = 0.0

    for l_idx, (ls, le) in enumerate(line_spans):
        # Audio for this line
        line_audio = data[int(ls * sr_val):int(le * sr_val)]
        out_audio_parts.append(line_audio)

        # Segment words for this line
        line_words = LINES[l_idx].split()
        dur = (le - ls)
        # Weight by word length
        weights = [max(1, len(re.sub(r'[^a-zA-Z]', '', w))) for w in line_words]
        total_w = sum(weights)

        t_cursor = curr_time_s
        for w, wt in zip(line_words, weights):
            w_dur = (wt / total_w) * dur
            word_timings.append({
                "w": w,
                "s": round(t_cursor, 3),
                "e": round(t_cursor + w_dur, 3)
            })
            t_cursor += w_dur

        curr_time_s += dur

        # Add pause after line
        if l_idx == 23:
            pause_s = 0.55  # dramatic pause before reveal!
        elif l_idx == 24:
            pause_s = 1.00  # hold 1s at end
        else:
            pause_s = 0.20  # crisp, natural sentence pause

        silence_samples = int(pause_s * sr_val)
        out_audio_parts.append(np.zeros((silence_samples, 2), dtype=data.dtype))
        curr_time_s += pause_s

    # Concatenate full tight audio
    final_audio = np.concatenate(out_audio_parts, axis=0)
    final_dur = len(final_audio) / sr_val
    print(f"\nFinal re-timed audio duration: {final_dur:.2f}s ({len(final_audio)} samples)")
    print(f"Total words timed: {len(word_timings)}")

    # Save to voice.wav and public/audio/voice.wav
    os.makedirs(os.path.dirname(OUT_WAV), exist_ok=True)
    os.makedirs(os.path.dirname(PUB_WAV), exist_ok=True)
    wavfile.write(OUT_WAV, sr_val, final_audio)
    wavfile.write(PUB_WAV, sr_val, final_audio)

    # Save words.json
    with open(WORDS_JSON, "w", encoding="utf-8") as f:
        json.dump(word_timings, f, indent=2)
    with open(PUB_WORDS, "w", encoding="utf-8") as f:
        json.dump(word_timings, f, indent=2)

    print(f"Successfully saved {OUT_WAV} and {WORDS_JSON}!")

if __name__ == "__main__":
    main()
