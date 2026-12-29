import asyncio
import json
import os
import subprocess
import edge_tts

VOICE = "en-GB-RyanNeural"
# Universal rule: speech paced moderately (~+20%), ~0.5s slower per line for natural articulation
RATE = "+20%"

# Universal rule: mandatory 0.5s pause between sentences for comedic breathing room & scene transitions
PAUSE_DEFAULT = 0.50

SCRIPT_LINES = [
    {
        "id": "S1",
        "section": "THE HOOK",
        "text": "He told the military to bolt heavy steel armor onto the parts of the airplane with zero bullet holes.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S2",
        "section": "THE MOCKING SKEPTIC",
        "text": "You see, World War Two bombers are returning to base shredded like Swiss cheese, and the generals are in a panic.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S3",
        "section": "THE MOCKING SKEPTIC",
        "text": "The head commander points at a bomber with wings and fuselage covered in bullet holes and yells, \"Are you blind? We need armor right where they're shooting them!\"",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S4",
        "section": "THE ESCALATION",
        "text": "But the engineers can't armor the whole plane, or it'll be too heavy to get off the ground.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S5",
        "section": "THE ESCALATION",
        "text": "So the generals order steel plates welded straight over the bullet clusters on the wings and tail.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S6",
        "section": "THE ESCALATION",
        "text": "The rival crews laugh at him as they fly back out to combat, convinced they've built an invincible flying fortress.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S7",
        "section": "THE DISASTER & PIVOT",
        "text": "But the next week, the losses double. Planes keep vanishing over the ocean.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S8",
        "section": "THE DISASTER & PIVOT",
        "text": "The commander grabs him by the jacket, demanding to know why the armored planes are dropping out of the sky.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S9",
        "section": "THE DISASTER & PIVOT",
        "text": "That's when he grabs a piece of chalk.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S10",
        "section": "THE ANALOGY & MECHANISM",
        "text": "You see, imagine walking through a hospital ward after a battle.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S11",
        "section": "THE ANALOGY & MECHANISM",
        "text": "Every wounded soldier has been shot in the arms and legs. Do you conclude that nobody gets shot in the heart? No. The men shot in the heart never made it to the hospital.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S12",
        "section": "THE IRONIC PAYOFF",
        "text": "The bombers with bullet holes in their wings were the ones surviving.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S13",
        "section": "THE IRONIC PAYOFF",
        "text": "The missing holes in the engine were on the planes sitting at the bottom of the English Channel.",
        "pause": PAUSE_DEFAULT
    },
    {
        "id": "S14",
        "section": "THE IRONIC PAYOFF",
        "text": "So they armored the clean spots, and the planes started coming home.",
        "pause": 0.8
    }
]

async def generate():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(root, "voice", "bombers")
    os.makedirs(out_dir, exist_ok=True)
    audio_dir = os.path.join(root, "public", "audio")
    os.makedirs(audio_dir, exist_ok=True)

    line_files = []
    all_words = []
    current_time_offset = 0.0
    line_timings = []

    print(f"[Edge TTS] Generating {len(SCRIPT_LINES)} lines (rate={RATE}, pause={PAUSE_DEFAULT}s)...")

    for i, line in enumerate(SCRIPT_LINES):
        raw_mp3 = os.path.join(out_dir, f"line_{i+1:02d}.mp3")
        communicate = edge_tts.Communicate(line["text"], VOICE, rate=RATE)

        with open(raw_mp3, "wb") as f:
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])

        # Measure exact duration of line
        cmd = [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", raw_mp3
        ]
        res = subprocess.run(cmd, stdout=subprocess.PIPE, text=True, check=True)
        dur = float(res.stdout.strip())

        line_timings.append({
            "line": i + 1,
            "id": line["id"],
            "section": line["section"],
            "text": line["text"],
            "start": round(current_time_offset, 3),
            "end": round(current_time_offset + dur, 3),
            "dur": round(dur, 3),
            "pause": line["pause"]
        })

        # Generate character-weighted word timestamps for this line
        words_in_text = line["text"].split()
        total_chars = sum(len(w) for w in words_in_text)
        word_offset = current_time_offset
        for w in words_in_text:
            w_dur = (len(w) / total_chars) * dur
            all_words.append({
                "w": w,
                "s": round(word_offset, 3),
                "e": round(word_offset + w_dur, 3)
            })
            word_offset += w_dur

        current_time_offset += dur + line["pause"]
        line_files.append((raw_mp3, line["pause"]))
        print(f"  Line {i+1:02d} ({dur:.2f}s + {line['pause']}s): {line['text'][:50]}...")

    # Save timings and word timestamps
    with open(os.path.join(out_dir, "line_timings.json"), "w", encoding="utf-8") as f:
        json.dump(line_timings, f, indent=2)

    with open(os.path.join(audio_dir, "bombers_words.json"), "w", encoding="utf-8") as f:
        json.dump(all_words, f, indent=2)

    print(f"Total lines: {len(line_timings)}, Total audio duration: {current_time_offset:.2f}s")

    # Concatenate all lines with silence padding using ffmpeg filter_complex
    inputs = []
    filter_parts = []
    for idx, (fpath, pause) in enumerate(line_files):
        inputs.extend(["-i", fpath])
        filter_parts.append(f"[{idx}:a]apad=pad_dur={pause}[a{idx}];")

    concat_inputs = "".join(f"[a{idx}]" for idx in range(len(line_files)))
    filter_str = "".join(filter_parts) + f"{concat_inputs}concat=n={len(line_files)}:v=0:a=1[aout]"

    clean_voice_path = os.path.join(audio_dir, "bombers_voiceover.wav")
    cmd_concat = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", filter_str,
        "-map", "[aout]",
        "-c:a", "pcm_s16le",
        clean_voice_path
    ]
    subprocess.run(cmd_concat, check=True)
    print(f"Clean voiceover generated at: {clean_voice_path}")

    # Measure voice duration
    cmd_dur = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", clean_voice_path]
    vdur = float(subprocess.run(cmd_dur, stdout=subprocess.PIPE, text=True, check=True).stdout.strip())
    print(f"Final Voiceover Duration: {vdur:.2f} seconds")

    # Mix voiceover with pure instrumental music (audio/stem_music.wav)
    music_track = os.path.join(root, "audio", "stem_music.wav")
    if not os.path.exists(music_track):
        music_track = os.path.join(audio_dir, "stem_music.wav")

    mix_path = os.path.join(audio_dir, "bombers_mix.wav")
    print(f"Mixing with clean instrumental music: {music_track}")
    mix_cmd = [
        "ffmpeg", "-y",
        "-i", clean_voice_path,
        "-stream_loop", "-1", "-i", music_track,
        "-filter_complex",
        f"[1:a]volume=0.18,atrim=0:{vdur},afade=t=out:st={max(0, vdur-2.0)}:d=2.0[bg];"
        f"[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-22:LRA=11:TP=-1.5[aout]",
        "-map", "[aout]",
        "-c:a", "pcm_s16le",
        mix_path
    ]
    subprocess.run(mix_cmd, check=True)
    print(f"Master ducked mix generated at: {mix_path}")

if __name__ == "__main__":
    asyncio.run(generate())
