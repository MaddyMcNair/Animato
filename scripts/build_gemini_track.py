import os
import json
import re
import numpy as np
import scipy.io.wavfile as wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_WAV = os.path.join(ROOT, "voice", "batbomb", "gemini_voice.wav")
OUT_VOICE = os.path.join(ROOT, "voice", "batbomb", "voice.wav")
PUB_VOICE = os.path.join(ROOT, "public", "audio", "voice.wav")
WORDS_JSON = os.path.join(ROOT, "voice", "batbomb", "words.json")
PUB_WORDS = os.path.join(ROOT, "public", "audio", "words.json")

# Verified chunk time spans from silencedetect in gemini_voice.wav
LINE_RANGES = [
    (1, [(0.27, 4.36)], "A dentist told the president he could bomb Japan with bats."),
    (2, [(5.03, 8.46)], "You see, he's on vacation in New Mexico when the war reaches America."),
    (3, [(9.11, 11.63), (12.12, 14.08)], "He's just walked through a cave packed with bats, and he can't stop thinking about two things."),
    (4, [(14.82, 15.23), (15.52, 17.71)], "One, a bat can carry about fifteen grams."),
    (5, [(18.45, 18.80), (19.08, 22.87)], "Two, bats love hiding in dark little corners, like the attic of a house."),
    (6, [(23.64, 26.74)], "So what if every bat carried a tiny fire bomb?"),
    (7, [(27.81, 28.96)], "He writes the president a letter."),
    (8, [(29.77, 31.98), (32.31, 33.56)], '"Bombs on bats?" a colonel laughs. "Why not butterflies, Doc?"'),
    (9, [(34.44, 38.07)], "But the president reads it and says it sounds wild, but worth a look."),
    (10, [(38.83, 39.97)], "So the dentist gets to work."),
    (11, [(40.77, 44.29)], "First, he drives across the country, trapping thousands of bats."),
    (12, [(45.00, 47.77)], "Then he finds out bats don't like carrying bombs."),
    (13, [(48.35, 50.12), (50.45, 52.82)], "So he chills them until they fall asleep, and packs them into trays like ice cube trays."),
    (14, [(53.71, 56.42)], '"You\'re putting bats in the fridge?" the colonel howls.'),
    (15, [(57.34, 60.60)], "Then they stack the trays inside a bomb and drop it out of a plane."),
    (16, [(61.56, 62.09), (62.52, 64.28), (64.69, 66.07)], "Here's the plan. The bomb opens, the bats wake up, and they do what bats always do. Hide in the nearest dark corner."),
    (17, [(66.62, 68.12), (68.93, 70.38), (70.80, 73.29)], "Under roofs. In attics. Hundreds of tiny fires, all hidden at once."),
    (18, [(74.21, 77.09)], "You know how your cat dives under the bed the second it hears thunder?"),
    (19, [(77.77, 78.18), (78.62, 80.34), (80.69, 82.52)], "Same thing. Except the bed is a wooden house, and the cat is carrying a fire bomb."),
    (20, [(83.63, 84.59), (85.05, 87.60)], "Then test day comes. A general drives out to a base in New Mexico to watch."),
    (21, [(88.31, 92.02)], "The bats are armed and ready, and then somebody leaves a door open."),
    (22, [(92.88, 93.32), (93.75, 95.22)], "Out they fly, and they do exactly what bats do."),
    (23, [(95.83, 98.08), (98.64, 100.57), (101.02, 102.04), (103.06, 104.54)], "They find the darkest places on the whole base. Under a fuel tank. Inside a hangar. Under a general's car."),
    (24, [(105.15, 106.22), (106.67, 108.08)], "Then the tiny bombs go off. The hangar burns down. The general's car burns with it."),
    (25, [(108.96, 111.41), (111.87, 113.25)], "The first target America's bat bomb ever hit was America's own base.")
]

def build():
    sr_val, data = wavfile.read(SRC_WAV)
    assembled_parts = []
    word_records = []
    cursor_time = 0.0
    line_timing_summary = []

    for idx, (line_num, sub_spans, line_text) in enumerate(LINE_RANGES):
        line_start_time = cursor_time
        line_sub_audios = []

        # Read sub spans
        for s_start, s_end in sub_spans:
            s_idx = int(s_start * sr_val)
            e_idx = int(s_end * sr_val)
            sub_audio = data[s_idx:e_idx]
            line_sub_audios.append(sub_audio)

        # Join sub spans with small 0.08s breath pause if multiple spans
        combined_line_audio = line_sub_audios[0]
        for sub_a in line_sub_audios[1:]:
            breath = np.zeros((int(0.08 * sr_val), 2), dtype=data.dtype)
            combined_line_audio = np.concatenate([combined_line_audio, breath, sub_a], axis=0)

        assembled_parts.append(combined_line_audio)
        line_dur = len(combined_line_audio) / sr_val
        line_end_time = line_start_time + line_dur

        # Word timing distribution for this line
        words = line_text.split()
        weights = [max(1, len(re.sub(r'[^a-zA-Z]', '', w))) for w in words]
        total_w = sum(weights)

        t_cur = line_start_time
        for w, wt in zip(words, weights):
            w_dur = (wt / total_w) * line_dur
            word_records.append({
                "w": w,
                "s": round(t_cur, 3),
                "e": round(t_cur + w_dur, 3)
            })
            t_cur += w_dur

        cursor_time = line_end_time
        line_timing_summary.append({
            "line": line_num,
            "text": line_text,
            "start": round(line_start_time, 3),
            "end": round(line_end_time, 3),
            "dur": round(line_dur, 3)
        })

        # Add pause after line
        if line_num == 24:
            pause_dur = 0.55  # dramatic pause before final reveal
        elif line_num == 25:
            pause_dur = 1.00  # hold 1s at end
        else:
            pause_dur = 0.20  # natural sentence pause

        assembled_parts.append(np.zeros((int(pause_dur * sr_val), 2), dtype=data.dtype))
        cursor_time += pause_dur

    final_audio = np.concatenate(assembled_parts, axis=0)
    total_dur = len(final_audio) / sr_val
    print(f"Total reconstructed duration: {total_dur:.2f}s ({len(final_audio)} samples)")
    print(f"Total frames at 30 fps: {int(total_dur * 30)}")

    # Write files
    wavfile.write(OUT_VOICE, sr_val, final_audio)
    wavfile.write(PUB_VOICE, sr_val, final_audio)

    with open(WORDS_JSON, "w", encoding="utf-8") as f:
        json.dump(word_records, f, indent=2)
    with open(PUB_WORDS, "w", encoding="utf-8") as f:
        json.dump(word_records, f, indent=2)

    with open(os.path.join(ROOT, "voice", "batbomb", "line_timings.json"), "w", encoding="utf-8") as f:
        json.dump(line_timing_summary, f, indent=2)

    print("Saved voice.wav, words.json, and line_timings.json successfully!")

if __name__ == "__main__":
    build()
