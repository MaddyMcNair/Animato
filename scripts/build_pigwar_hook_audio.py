import os
import numpy as np
import scipy.io.wavfile as wavfile
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB_AUDIO = os.path.join(ROOT, "public", "audio")
OUT_MIX = os.path.join(PUB_AUDIO, "pigwar_hook_mix.wav")

sr = 48000
duration = 5.0  # 150 frames @ 30 fps
n_samples = int(duration * sr)

# 1. Voiceover Track (Line 1 only)
sr_v, voice_raw = wavfile.read(os.path.join(PUB_AUDIO, "pigwar_voice.wav"))
if voice_raw.ndim == 1:
    voice_raw = np.column_stack([voice_raw, voice_raw])
voice = voice_raw[:n_samples].astype(np.float32) / 32768.0

# Line 1 ends around 3.56s; fade out cleanly before Line 2 starts at 3.76s
cut_start = int(3.56 * sr)
cut_end = int(3.66 * sr)
fade_len = cut_end - cut_start
if len(voice) > cut_start:
    fade = np.linspace(1.0, 0.0, min(fade_len, len(voice) - cut_start))
    voice[cut_start:cut_start + len(fade)] *= fade[:, None]
    voice[cut_start + len(fade):] = 0.0

# 2. Background Music
sr_m, music_raw = wavfile.read(os.path.join(ROOT, "audio", "stem_music.wav"))
if music_raw.dtype == np.int32:
    music = music_raw[:n_samples].astype(np.float32) / 2147483648.0
else:
    music = music_raw[:n_samples].astype(np.float32) / 32768.0
if music.ndim == 1:
    music = np.column_stack([music, music])

# Voice envelope for ducking
voice_env = np.abs(voice[:, 0]) + np.abs(voice[:, 1])
kernel = np.hanning(int(0.15 * sr))
kernel /= kernel.sum()
voice_env = signal.convolve(voice_env, kernel, mode="same")
duck_gain = np.interp(voice_env, [0.01, 0.15], [0.32, 0.18])
music_ducked = music * duck_gain[:, None]

# 3. Nature Ambience (Gentle breeze + distant waves + distant seagulls)
t = np.linspace(0, duration, n_samples, endpoint=False)
rng = np.random.RandomState(42)

# Breeze (pink noise bandpassed)
white = rng.normal(0, 1, n_samples)
sos_breeze = signal.butter(3, [180, 1200], btype="bandpass", fs=sr, output="sos")
breeze = signal.sosfilt(sos_breeze, white)
# Undulating gust envelope
gust = 0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t) + 0.2 * np.sin(2 * np.pi * 0.42 * t)
breeze = breeze * gust * 0.045
breeze_stereo = np.column_stack([breeze * 0.95, breeze * 1.05])

# Distant ocean swell (gentle low roll)
sos_wave = signal.butter(2, [45, 280], btype="bandpass", fs=sr, output="sos")
wave = signal.sosfilt(sos_wave, rng.normal(0, 1, n_samples)) * 0.035
wave_swell = 0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * t - 1.0)
wave_stereo = np.column_stack([wave * wave_swell, wave * (1.0 - wave_swell * 0.3)])

# Distant seagulls
def make_seagull(seed=10):
    dur = 0.48
    n = int(dur * sr)
    ts = np.linspace(0, dur, n, endpoint=False)
    pitch = 1600 + 900 * np.exp(-((ts - 0.12)/0.09)**2) - 350 * (ts / dur)
    vib = 50 * np.sin(2 * np.pi * 15 * ts)
    phase = 2 * np.pi * np.cumsum(pitch + vib) / sr
    wave_sg = np.sin(phase) + 0.5 * np.sin(2 * phase) + 0.25 * np.sin(3 * phase)
    sos_sg = signal.butter(2, [1300, 3600], btype="bandpass", fs=sr, output="sos")
    filt = signal.sosfilt(sos_sg, wave_sg)
    env = (np.sin(np.pi * (ts / dur)) ** 1.6) * 0.04
    return filt * env

ambience = breeze_stereo + wave_stereo

# Place two faint distant seagulls at 1.4s (right) and 4.2s (left)
for pos_sec, pan_r in [(1.4, 0.75), (4.1, 0.25)]:
    sg = make_seagull()
    i0 = int(pos_sec * sr)
    i1 = i0 + len(sg)
    if i1 <= n_samples:
        ambience[i0:i1, 0] += sg * (1.0 - pan_r)
        ambience[i0:i1, 1] += sg * pan_r

# 4. Comedic Potato Chewing / Crunch Foley
def make_crunch(seed):
    r = np.random.RandomState(seed)
    dur = 0.16
    n = int(dur * sr)
    tc = np.linspace(0, dur, n, endpoint=False)
    
    # Sharp potato snap
    noise = r.normal(0, 1, n)
    sos_snap = signal.butter(4, [2200, 7500], btype="bandpass", fs=sr, output="sos")
    snap = signal.sosfilt(sos_snap, noise) * np.exp(-tc / 0.018) * 0.85
    
    # Granular crunch body
    crackle = np.zeros(n)
    for _ in range(14):
        p = r.randint(0, int(0.11 * sr))
        g_len = r.randint(int(0.004 * sr), int(0.022 * sr))
        if p + g_len < n:
            crackle[p:p+g_len] += r.normal(0, 1, g_len) * np.hanning(g_len)
    sos_body = signal.butter(3, [1100, 4200], btype="bandpass", fs=sr, output="sos")
    body = signal.sosfilt(sos_body, crackle) * np.exp(-tc / 0.075) * 0.7
    
    # Jaw thump & squish
    thump = np.sin(2 * np.pi * 115 * tc) * np.exp(-tc / 0.032) * 0.35
    squish = np.sin(2 * np.pi * (450 - 250 * tc / dur) * tc) * np.exp(-tc / 0.04) * 0.25
    
    res = snap + body + thump + squish
    peak = np.max(np.abs(res)) + 1e-6
    return (res / peak) * 0.22

# Timing: 10 chewing crunches over 5s (synced to 14-frame cycle @ 30fps)
# frames: 8, 22, 36, 50, 64, 78, 92, 106, 120, 134
chew_frames = [8, 22, 36, 50, 64, 78, 92, 106, 120, 134]
foley = np.zeros((n_samples, 2), dtype=np.float32)

for idx, f in enumerate(chew_frames):
    pos_sec = f / 30.0
    crunch = make_crunch(seed=100 + idx * 7)
    i0 = int(pos_sec * sr)
    i1 = i0 + len(crunch)
    if i1 <= n_samples:
        # Subtle stereo placement (pig is slightly center-right/center)
        pan = 0.52 + (idx % 2) * 0.04 - 0.02
        # Duck crunch slightly when voiceover peak is loudest
        vo_level = np.mean(voice_env[i0:i1]) if i1 <= len(voice_env) else 0.0
        gain = 0.85 if vo_level > 0.08 else 1.25
        foley[i0:i1, 0] += crunch * (1.0 - pan) * gain
        foley[i0:i1, 1] += crunch * pan * gain

# 5. Master Mix Assembly
master = voice * 1.15 + music_ducked * 1.05 + ambience + foley

# Soft limiter / normalizer to -0.5 dB
peak = np.max(np.abs(master))
print(f"Mix peak before limiting: {peak:.3f}")
if peak > 0.95:
    master = (master / peak) * 0.94
else:
    master = master * 1.05

# Final 10ms smooth ramp at boundaries
ramp_n = int(0.01 * sr)
ramp_in = np.linspace(0, 1, ramp_n)
ramp_out = np.linspace(1, 0, ramp_n)
master[:ramp_n] *= ramp_in[:, None]
master[-ramp_n:] *= ramp_out[:, None]

out_int16 = (np.clip(master, -0.98, 0.98) * 32767.0).astype(np.int16)
wavfile.write(OUT_MIX, sr, out_int16)
print(f"Written 5.0s master mix: {OUT_MIX} ({len(out_int16)} samples, {duration}s)")
