"""
Assemble the 14 Google Flow Omni video clips into the final YouTube Short (1080x1920, 30fps)
synchronized with the master audio mix and word-level kinetic captions.
"""

import json
import os
import subprocess
import sys

def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    clips_dir = os.path.join(root, "out", "flow_clips")
    audio_path = os.path.join(root, "public", "audio", "moonhoax_mix.wav")
    words_path = os.path.join(root, "public", "audio", "moonhoax_words.json")
    timings_path = os.path.join(root, "voice", "moonhoax", "line_timings.json")
    output_path = os.path.join(root, "out", "moonhoax_flow.mp4")
    temp_dir = os.path.join(root, "out", "flow_temp")
    os.makedirs(temp_dir, exist_ok=True)

    with open(timings_path, "r", encoding="utf-8") as f:
        timings = json.load(f)

    with open(words_path, "r", encoding="utf-8") as f:
        words_data = json.load(f)

    # Calculate exact duration for each of the 14 scenes
    total_audio_dur = 50.410
    scene_segments = []
    for i in range(len(timings)):
        start = timings[i]["start"]
        end = timings[i+1]["start"] if i + 1 < len(timings) else total_audio_dur
        dur = end - start
        clip_name = f"scene_{i+1:02d}.mp4"
        clip_path = os.path.join(clips_dir, clip_name)
        scene_segments.append({
            "index": i + 1,
            "clip_path": clip_path,
            "start": start,
            "end": end,
            "dur": dur,
            "text": timings[i]["text"]
        })

    print(f"Total scenes to assemble: {len(scene_segments)}")
    for s in scene_segments:
        exists = os.path.exists(s["clip_path"])
        print(f"Scene {s['index']:02d}: dur={s['dur']:.3f}s exists={exists} -> {s['clip_path']}")

    # Generate ASS subtitle file for kinetic captions
    # Universal rules: uppercase kinetic captions, small white with dark outline, y: 1320 (within 1250-1400)
    ass_path = os.path.join(temp_dir, "captions.ass")
    with open(ass_path, "w", encoding="utf-8") as f:
        f.write("""[Script Info]
Title: Moon Hoax Kinetic Captions
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Impact,64,&H00FFFFFF,&H000000FF,&H00101010,&H80000000,-1,0,0,0,100,100,2,0,1,6,3,2,60,60,560,1
Style: Highlight,Impact,68,&H0030E8FF,&H000000FF,&H00101010,&H80000000,-1,0,0,0,105,105,2,0,1,7,4,2,60,60,560,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""")

        def fmt_time(t):
            h = int(t // 3600)
            m = int((t % 3600) // 60)
            s = int(t % 60)
            cs = int(round((t - int(t)) * 100))
            if cs >= 100:
                cs = 99
            return f"{h:d}:{m:02d}:{s:02d}.{cs:02d}"

        # Build word events with kinetic pop
        highlight_keywords = {
            "BAT-PEOPLE", "MOON", "BELIEVED", "1835", "SUN", "DISCOVERY",
            "HERSCHEL", "TELESCOPE", "LIFE", "UNICORNS", "TEMPLES",
            "LINE", "FIFTEEN", "THOUSAND", "8,000", "15,000", "CLOSED",
            "NEVER", "ORIGINAL", "SOUTH", "AFRICA", "PRINTER'S", "PRINTERS",
            "LAUGH", "SALES"
        }

        # Cluster words into short kinetic punch phrases (1-3 words)
        words = words_data if isinstance(words_data, list) else words_data.get("words", [])
        for item in words:
            w_word = item.get("w") or item.get("word", "")
            w_start = item.get("s") if "s" in item else item.get("start", 0.0)
            w_end = item.get("e") if "e" in item else item.get("end", w_start + 0.2)
            clean_word = w_word.strip().upper().replace(",", "").replace(".", "").replace("!", "").replace("?", "").replace('"', '').replace("'", "")
            if not clean_word:
                continue
            style = "Highlight" if clean_word in highlight_keywords else "Default"
            t1 = fmt_time(w_start)
            t2 = fmt_time(w_end)
            f.write(f"Dialogue: 0,{t1},{t2},{style},,0,0,0,,{clean_word}\n")

    print(f"Kinetic captions ASS generated: {ass_path}")

    # Check if all 14 scene files are available before full render
    missing = [s for s in scene_segments if not os.path.exists(s["clip_path"])]
    if missing:
        print(f"Waiting for {len(missing)} scenes: {[m['index'] for m in missing]}")
        return

    # Process each scene segment to exact target duration, 1080x1920 @ 30fps
    processed_list = os.path.join(temp_dir, "concat_list.txt")
    with open(processed_list, "w", encoding="utf-8") as f:
        for s in scene_segments:
            seg_out = os.path.join(temp_dir, f"seg_{s['index']:02d}.mp4")
            # Filter graph: scale to 1080x1920, adjust pts to target duration, set 30fps
            # Original duration of flow clip is 4.0s
            pts_factor = s["dur"] / 4.0
            if not os.path.exists(seg_out) or os.path.getsize(seg_out) == 0:
                print(f"Encoding segment {s['index']:02d} ({s['dur']:.2f}s)...")
                cmd = [
                    "ffmpeg", "-y",
                    "-i", s["clip_path"],
                    "-filter_complex",
                    f"[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setpts={pts_factor:.6f}*PTS,fps=30[v]",
                    "-map", "[v]",
                    "-t", f"{s['dur']:.3f}",
                    "-c:v", "libx264", "-preset", "fast", "-crf", "18",
                    seg_out
                ]
                subprocess.run(cmd, check=True)
            f.write(f"file '{seg_out.replace(chr(92), '/')}'\n")

    # Step 2: Concat all segments and mux with master audio mix and ASS captions
    print("Concatenating all segments with audio and burning captions...")
    # Use relative path with forward slashes to avoid Windows drive colon escaping issues in ffmpeg filters
    rel_ass_path = os.path.relpath(ass_path, root).replace("\\", "/")
    final_cmd = [
        "ffmpeg", "-y",
        "-f", "concat", "-safe", "0", "-i", processed_list,
        "-i", audio_path,
        "-vf", f"ass={rel_ass_path}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-c:a", "aac", "-b:a", "320k",
        "-shortest",
        output_path
    ]
    subprocess.run(final_cmd, check=True)
    print(f"SUCCESS: Final video exported to {output_path}")

if __name__ == "__main__":
    main()
