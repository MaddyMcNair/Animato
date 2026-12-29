"""
Assemble Google Flow video clips for the WWII Bomber Survivorship Bias Short (1080x1920, 30fps)
synchronized with the master audio mix and word-level kinetic captions.
"""

import json
import os
import subprocess
import sys

def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    clips_dir = os.path.join(root, "out", "flow_clips_bombers")
    audio_path = os.path.join(root, "public", "audio", "bombers_mix.wav")
    words_path = os.path.join(root, "public", "audio", "bombers_words.json")
    timings_path = os.path.join(root, "voice", "bombers", "line_timings.json")
    output_path = os.path.join(root, "out", "bombers_flow.mp4")
    temp_dir = os.path.join(root, "out", "flow_temp_bombers")
    os.makedirs(clips_dir, exist_ok=True)
    os.makedirs(temp_dir, exist_ok=True)

    with open(timings_path, "r", encoding="utf-8") as f:
        timings = json.load(f)

    with open(words_path, "r", encoding="utf-8") as f:
        words_data = json.load(f)

    # Get total audio duration from the audio file using ffprobe
    probe_cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", audio_path
    ]
    try:
        total_audio_dur = float(subprocess.check_output(probe_cmd).strip())
    except Exception:
        total_audio_dur = 60.50

    print(f"Master Audio Duration: {total_audio_dur:.3f}s")

    # Build scene segments based on line timings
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
    missing = []
    for s in scene_segments:
        exists = os.path.exists(s["clip_path"])
        print(f"Scene {s['index']:02d}: dur={s['dur']:.3f}s exists={exists} -> {s['clip_path']}")
        if not exists:
            missing.append(s["clip_path"])

    if missing:
        print(f"\n[WARNING] {len(missing)} clips are missing from {clips_dir}!")
        print("Clips must be present before full assembly.")

    # Generate ASS subtitle file for kinetic captions
    ass_path = os.path.join(temp_dir, "captions.ass")
    with open(ass_path, "w", encoding="utf-8") as f:
        f.write("""[Script Info]
Title: WWII Bomber Kinetic Captions
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Impact,64,&H00FFFFFF,&H000000FF,&H00101010,&H80000000,-1,0,0,0,100,100,2,0,1,6,3,2,60,60,560,1
Style: Highlight,Impact,68,&H0030E8FF,&H000000FF,&H00101010,&H80000000,-1,0,0,0,105,105,2,0,1,7,4,2,60,60,560,1
Style: Warning,Impact,68,&H003030FF,&H000000FF,&H00101010,&H80000000,-1,0,0,0,105,105,2,0,1,7,4,2,60,60,560,1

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

        highlight_keywords = {
            "ARMOR", "ZERO", "BULLET", "HOLES", "BOMBERS", "SWISS", "CHEESE",
            "PANIC", "BLIND", "SHOOTING", "STEEL", "PLATES", "LAUGH", "INVINCIBLE",
            "FORTRESS", "DOUBLE", "VANISHING", "OCEAN", "DROPPING", "SKY", "CHALK",
            "HOSPITAL", "BATTLE", "HEART", "SURVIVING", "MISSING", "CHANNEL", "CLEAN", "HOME"
        }
        warning_keywords = {
            "DEAD", "DROPPING", "VANISHING", "DISASTER", "DOUBLE", "ZERO"
        }

        words = words_data if isinstance(words_data, list) else words_data.get("words", [])
        for item in words:
            w_word = item.get("w") or item.get("word", "")
            w_start = item.get("s") if "s" in item else item.get("start", 0.0)
            w_end = item.get("e") if "e" in item else item.get("end", w_start + 0.2)
            clean_word = w_word.strip().upper().replace(",", "").replace(".", "").replace("!", "").replace("?", "").replace('"', '').replace("'", "")
            if not clean_word:
                continue
            if clean_word in warning_keywords:
                style = "Warning"
            elif clean_word in highlight_keywords:
                style = "Highlight"
            else:
                style = "Default"
            t1 = fmt_time(w_start)
            t2 = fmt_time(w_end)
            f.write(f"Dialogue: 0,{t1},{t2},{style},,0,0,0,,{clean_word}\n")

    print(f"Generated ASS captions: {ass_path}")

    if missing:
        print("[INFO] Waiting for all clips to be generated before rendering final video.")
        return

    # Trim and process each scene clip
    processed_clips = []
    for s in scene_segments:
        p_clip = os.path.join(temp_dir, f"proc_scene_{s['index']:02d}.mp4")
        dur_str = f"{s['dur']:.3f}"
        
        # Check source clip duration
        probe_clip = [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", s["clip_path"]
        ]
        src_dur = float(subprocess.check_output(probe_clip).strip())
        
        # If source is shorter than needed, loop or slow down; if longer, trim or speed up
        speed_factor = src_dur / s["dur"]
        # Use setpts to adjust duration exactly, and scale to 1080x1920
        vf_filter = (
            f"scale=1080:1920:force_original_aspect_ratio=decrease,"
            f"pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black,"
            f"fps=30,setpts=PTS*{1.0/speed_factor}"
        )
        cmd = [
            "ffmpeg", "-y", "-i", s["clip_path"],
            "-vf", vf_filter,
            "-t", dur_str,
            "-c:v", "libx264", "-preset", "fast", "-crf", "18",
            "-an", p_clip
        ]
        subprocess.run(cmd, check=True)
        processed_clips.append(p_clip)

    # Concat file list
    concat_list = os.path.join(temp_dir, "concat.txt")
    with open(concat_list, "w", encoding="utf-8") as f:
        for p in processed_clips:
            f.write(f"file '{p.replace(os.sep, '/')}'\n")

    stitched_raw = os.path.join(temp_dir, "stitched_raw.mp4")
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0",
        "-i", concat_list, "-c", "copy", stitched_raw
    ], check=True)

    # Final burn: mux audio, burn ASS subtitles
    # Using relative path for ass to avoid Windows drive colon issue
    rel_ass = os.path.relpath(ass_path, root).replace("\\", "/")
    final_vf = f"ass={rel_ass}"

    final_cmd = [
        "ffmpeg", "-y",
        "-i", stitched_raw,
        "-i", audio_path,
        "-vf", final_vf,
        "-c:v", "libx264", "-preset", "slow", "-crf", "16",
        "-c:a", "aac", "-b:a", "192k",
        "-shortest",
        output_path
    ]
    print("Running final assembly render...")
    subprocess.run(final_cmd, check=True)
    print(f"\n[SUCCESS] Final WWII Bomber Short rendered to: {output_path}")

if __name__ == "__main__":
    main()
