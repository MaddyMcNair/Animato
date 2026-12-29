import json
import subprocess

out = subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", "test_emotional_umbriel.wav"])
streams = json.loads(out)["streams"][0]
print("Codec:", streams.get("codec_name"))
print("Sample rate:", streams.get("sample_rate"))
print("Channels:", streams.get("channels"))
print("Duration:", streams.get("duration"))

# Check silences
cmd = ["ffmpeg", "-i", "test_emotional_umbriel.wav", "-af", "silencedetect=n=-30dB:d=0.2", "-f", "null", "-"]
res = subprocess.run(cmd, capture_output=True, text=True)
for l in res.stderr.splitlines():
    if "silence" in l:
        print(l)
