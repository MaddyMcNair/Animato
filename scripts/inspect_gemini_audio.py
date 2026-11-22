import os
import json
import numpy as np
import scipy.io.wavfile as wavfile
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WAV_PATH = os.path.join(ROOT, "voice", "batbomb", "gemini_voice.wav")

sr, data = wavfile.read(WAV_PATH)
print(f"Sample rate: {sr}, shape: {data.shape}, dtype: {data.dtype}")
dur = len(data) / sr
print(f"Total duration: {dur:.2f}s")
