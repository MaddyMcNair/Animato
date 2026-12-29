import json
import os
import numpy as np
import scipy.io.wavfile as wavfile
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB_AUDIO = os.path.join(ROOT, "public", "audio")
VOICE_WAV = os.path.join(PUB_AUDIO, "pigwar_voice.wav")
MUSIC_WAV = os.path.join(ROOT, "audio", "stem_music.wav")
OUT_MIX = os.path.join(PUB_AUDIO, "pigwar_mix.wav")

sr = 48000

# 1. Read Master Voice
sr_v, voice_raw = wavfile.read(VOICE_WAV)
assert sr_v == sr
if voice_raw.ndim == 1:
    voice_raw = np.column_stack([voice_raw, voice_raw])
n_samples = len(voice_raw)
duration = n_samples / sr
total_frames = int(round(duration * 30))

print(f"Master voice duration: {duration:.2f}s ({n_samples} samples, {total_frames} frames)")
voice = voice_raw.astype(np.float32) / 32768.0

# Voice envelope for music ducking
voice_env = np.abs(voice[:, 0]) + np.abs(voice[:, 1])
kernel = np.hanning(int(0.18 * sr))
kernel /= kernel.sum()
voice_env = signal.convolve(voice_env, kernel, mode="same")
duck_gain = np.interp(voice_env, [0.01, 0.15], [0.30, 0.18])

# 2. Read and Loop Music Track
sr_m, music_raw = wavfile.read(MUSIC_WAV)
assert sr_m == sr
if music_raw.dtype == np.int32:
    music_f = music_raw.astype(np.float32) / 2147483648.0
else:
    music_f = music_raw.astype(np.float32) / 32768.0
if music_f.ndim == 1:
    music_f = np.column_stack([music_f, music_f])

# Loop music to fill entire duration
looped_music = np.zeros((n_samples, 2), dtype=np.float32)
m_len = len(music_f)
cur = 0
while cur < n_samples:
    take = min(m_len, n_samples - cur)
    looped_music[cur:cur + take] = music_f[:take]
    cur += take

# Apply ducking gain
music_ducked = looped_music * duck_gain[:, None]

# Smooth fade out at the very end (last 2 seconds)
fade_out_samples = int(2.0 * sr)
fade_out = np.linspace(1.0, 0.0, fade_out_samples)
music_ducked[-fade_out_samples:, 0] *= fade_out
music_ducked[-fade_out_samples:, 1] *= fade_out

# 3. Nature Ambience (Gentle breeze + ocean waves + distant seagulls)
t = np.linspace(0, duration, n_samples, endpoint=False)
rng = np.random.RandomState(42)

# Breeze (pink noise bandpassed)
white = rng.normal(0, 1, n_samples)
sos_breeze = signal.butter(3, [180, 1200], btype="bandpass", fs=sr, output="sos")
breeze = signal.sosfilt(sos_breeze, white)
gust = 0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t) + 0.2 * np.sin(2 * np.pi * 0.42 * t)
breeze = breeze * gust * 0.035
breeze_stereo = np.column_stack([breeze * 0.95, breeze * 1.05])

# Ocean swell
sos_wave = signal.butter(2, [45, 280], btype="bandpass", fs=sr, output="sos")
wave = signal.sosfilt(sos_wave, rng.normal(0, 1, n_samples)) * 0.03
wave_swell = 0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * t - 1.0)
wave_stereo = np.column_stack([wave * wave_swell, wave * (1.0 - wave_swell * 0.3)])

ambience = breeze_stereo + wave_stereo

# Distant seagulls helper
def make_seagull():
    dur = 0.45
    n = int(dur * sr)
    ts = np.linspace(0, dur, n, endpoint=False)
    pitch = 1600 + 900 * np.exp(-((ts - 0.12) / 0.09) ** 2) - 350 * (ts / dur)
    vib = 50 * np.sin(2 * np.pi * 15 * ts)
    phase = 2 * np.pi * np.cumsum(pitch + vib) / sr
    wave_sg = np.sin(phase) + 0.5 * np.sin(2 * phase) + 0.25 * np.sin(3 * phase)
    sos_sg = signal.butter(2, [1300, 3600], btype="bandpass", fs=sr, output="sos")
    filt = signal.sosfilt(sos_sg, wave_sg)
    env = (np.sin(np.pi * (ts / dur)) ** 1.6) * 0.035
    return filt * env

for pos_sec, pan_r in [(1.4, 0.75), (4.1, 0.25), (14.2, 0.8), (28.5, 0.3), (33.0, 0.7), (71.5, 0.4)]:
    sg = make_seagull()
    i0 = int(pos_sec * sr)
    i1 = i0 + len(sg)
    if i1 <= n_samples:
        ambience[i0:i1, 0] += sg * (1.0 - pan_r)
        ambience[i0:i1, 1] += sg * pan_r

# 4. Foley Sound Effects
foley = np.zeros((n_samples, 2), dtype=np.float32)

# A. Potato Chewing Crunch Foley
def make_crunch(seed):
    r = np.random.RandomState(seed)
    dur = 0.16
    n = int(dur * sr)
    tc = np.linspace(0, dur, n, endpoint=False)
    noise = r.normal(0, 1, n)
    sos_snap = signal.butter(4, [2200, 7500], btype="bandpass", fs=sr, output="sos")
    snap = signal.sosfilt(sos_snap, noise) * np.exp(-tc / 0.018) * 0.85
    crackle = np.zeros(n)
    for _ in range(12):
        p = r.randint(0, int(0.11 * sr))
        g_len = r.randint(int(0.004 * sr), int(0.02 * sr))
        if p + g_len < n:
            crackle[p:p + g_len] += r.normal(0, 1, g_len) * np.hanning(g_len)
    sos_body = signal.butter(3, [1100, 4200], btype="bandpass", fs=sr, output="sos")
    body = signal.sosfilt(sos_body, crackle) * np.exp(-tc / 0.075) * 0.65
    thump = np.sin(2 * np.pi * 115 * tc) * np.exp(-tc / 0.032) * 0.35
    squish = np.sin(2 * np.pi * (450 - 250 * tc / dur) * tc) * np.exp(-tc / 0.04) * 0.25
    res = snap + body + thump + squish
    peak = np.max(np.abs(res)) + 1e-6
    return (res / peak) * 0.20

# Chewing frame points:
# S1 (hook): frames 8, 22, 36, 50, 64, 78, 92, 106
# S3 (eats potatoes): frames 495, 510, 525, 540
# S4 (again and again): frames 580, 595, 610
# S20 (angel pig eating): frames 2110, 2125, 2140, 2155, 2170, 2185
chew_frames = [
    8, 22, 36, 50, 64, 78, 92, 106,
    495, 510, 525, 540,
    580, 595, 610,
    2110, 2125, 2140, 2155, 2170, 2185
]
for idx, f in enumerate(chew_frames):
    pos_sec = f / 30.0
    crunch = make_crunch(seed=100 + idx * 7)
    i0 = int(pos_sec * sr)
    i1 = i0 + len(crunch)
    if i1 <= n_samples:
        pan = 0.52 + (idx % 2) * 0.04 - 0.02
        vo_level = np.mean(voice_env[i0:i1]) if i1 <= len(voice_env) else 0.0
        gain = 0.85 if vo_level > 0.08 else 1.25
        foley[i0:i1, 0] += crunch * (1.0 - pan) * gain
        foley[i0:i1, 1] += crunch * pan * gain

# B. S5 Coffee Mug Drop & Shatter
def make_mug_shatter():
    dur = 0.55
    n = int(dur * sr)
    tm = np.linspace(0, dur, n, endpoint=False)
    # Metallic ceramic clink & fracture
    clink1 = np.sin(2 * np.pi * 2450 * tm) * np.exp(-tm / 0.06) * 0.35
    clink2 = np.sin(2 * np.pi * 3820 * tm) * np.exp(-tm / 0.04) * 0.28
    # Ceramic crumble & bounce
    rm = np.random.RandomState(88)
    noise = rm.normal(0, 1, n)
    sos_frag = signal.butter(4, [2500, 9000], btype="bandpass", fs=sr, output="sos")
    frag = signal.sosfilt(sos_frag, noise) * np.exp(-tm / 0.12) * 0.4
    res = clink1 + clink2 + frag
    return (res / (np.max(np.abs(res)) + 1e-6)) * 0.25

# Frame 648 = 21.60s (farmer drops mug)
mug = make_mug_shatter()
i0 = int(21.60 * sr)
i1 = i0 + len(mug)
if i1 <= n_samples:
    foley[i0:i1, 0] += mug * 0.6
    foley[i0:i1, 1] += mug * 0.4

# C. S5 Black Powder Rifle Shot & Smoke Puff
def make_gunshot():
    dur = 0.85
    n = int(dur * sr)
    tg = np.linspace(0, dur, n, endpoint=False)
    # Sub thump
    thump_freq = np.linspace(150, 45, n)
    thump = np.sin(2 * np.pi * thump_freq * tg) * np.exp(-tg / 0.09) * 0.55
    # Whip crack
    rg = np.random.RandomState(77)
    noise = rg.normal(0, 1, n)
    sos_crack = signal.butter(3, [1200, 6500], btype="bandpass", fs=sr, output="sos")
    crack = signal.sosfilt(sos_crack, noise) * np.exp(-tg / 0.025) * 0.65
    # Reverberant tail
    sos_tail = signal.butter(2, [300, 1800], btype="bandpass", fs=sr, output="sos")
    tail = signal.sosfilt(sos_tail, noise) * np.exp(-tg / 0.35) * 0.28
    res = thump + crack + tail
    return (res / (np.max(np.abs(res)) + 1e-6)) * 0.32

# Frame 702 = 23.40s (farmer shoots)
gun = make_gunshot()
i0 = int(23.40 * sr)
i1 = i0 + len(gun)
if i1 <= n_samples:
    foley[i0:i1, 0] += gun * 0.52
    foley[i0:i1, 1] += gun * 0.48

# D. S7 Boots on Beach Pebbles
def make_footstep(seed):
    dur = 0.18
    n = int(dur * sr)
    tf = np.linspace(0, dur, n, endpoint=False)
    rf = np.random.RandomState(seed)
    noise = rf.normal(0, 1, n)
    sos_crunch = signal.butter(3, [800, 4500], btype="bandpass", fs=sr, output="sos")
    step = signal.sosfilt(sos_crunch, noise) * np.exp(-tf / 0.05) * 0.22
    thud = np.sin(2 * np.pi * 90 * tf) * np.exp(-tf / 0.035) * 0.25
    res = step + thud
    return (res / (np.max(np.abs(res)) + 1e-6)) * 0.16

# Frames in S7 (845, 860, 875) = 28.16s, 28.66s, 29.16s
for idx, f in enumerate([845, 860, 875]):
    pos_sec = f / 30.0
    step = make_footstep(seed=200 + idx)
    i0 = int(pos_sec * sr)
    i1 = i0 + len(step)
    if i1 <= n_samples:
        foley[i0:i1, 0] += step * 0.5
        foley[i0:i1, 1] += step * 0.5

# E. S14 Porcelain Teacup Clink & Delicate Sip
def make_teacup_clink():
    dur = 0.4
    n = int(dur * sr)
    tt = np.linspace(0, dur, n, endpoint=False)
    ping1 = np.sin(2 * np.pi * 3420 * tt) * np.exp(-tt / 0.08) * 0.25
    ping2 = np.sin(2 * np.pi * 5140 * tt) * np.exp(-tt / 0.05) * 0.18
    res = ping1 + ping2
    return res * 0.22

# Frame 1525 = 50.83s (Admiral sips tea)
tea = make_teacup_clink()
i0 = int(50.83 * sr)
i1 = i0 + len(tea)
if i1 <= n_samples:
    foley[i0:i1, 0] += tea * 0.45
    foley[i0:i1, 1] += tea * 0.55

# F. S16 Rolling Stormy Ocean Waves
def make_storm_swell():
    dur = 3.2
    n = int(dur * sr)
    ts = np.linspace(0, dur, n, endpoint=False)
    rs = np.random.RandomState(45)
    noise = rs.normal(0, 1, n)
    sos_swell = signal.butter(2, [35, 160], btype="bandpass", fs=sr, output="sos")
    swell = signal.sosfilt(sos_swell, noise) * (np.sin(np.pi * (ts / dur)) ** 1.5) * 0.22
    sos_spray = signal.butter(3, [600, 2800], btype="bandpass", fs=sr, output="sos")
    spray = signal.sosfilt(sos_spray, noise) * (np.sin(np.pi * (ts / dur)) ** 2) * 0.08
    return swell + spray

# S16 starts at 56.63s
storm = make_storm_swell()
i0 = int(56.65 * sr)
i1 = i0 + len(storm)
if i1 <= n_samples:
    foley[i0:i1, 0] += storm * 0.55
    foley[i0:i1, 1] += storm * 0.45

# G. S20 Angelic Chime & Sparkle
def make_angelic_chime():
    dur = 2.5
    n = int(dur * sr)
    tc = np.linspace(0, dur, n, endpoint=False)
    # Pentatonic notes: C6, E6, G6, C7 (1046, 1318, 1568, 2093 Hz)
    notes = [1046.5, 1318.5, 1567.98, 2093.0]
    res = np.zeros(n)
    for idx, freq in enumerate(notes):
        offset = int(idx * 0.22 * sr)
        remain = n - offset
        if remain > 0:
            sub_t = tc[:remain]
            tone = np.sin(2 * np.pi * freq * sub_t) * np.exp(-sub_t / 0.6) * 0.12
            res[offset:] += tone
    return res

# S20 starts at ~69.83s
chime = make_angelic_chime()
i0 = int(70.20 * sr)
i1 = i0 + len(chime)
if i1 <= n_samples:
    foley[i0:i1, 0] += chime * 0.45
    foley[i0:i1, 1] += chime * 0.55

# 5. Master Mix Assembly
master = voice * 1.15 + music_ducked * 1.05 + ambience + foley

# Brickwall soft limiter to -0.5 dB (0.944 peak)
peak = np.max(np.abs(master))
print(f"Mix peak before limiting: {peak:.3f}")
if peak > 0.94:
    master = (master / peak) * 0.94
else:
    master = master * 1.02

# Boundary ramps
ramp_n = int(0.015 * sr)
ramp_in = np.linspace(0, 1, ramp_n)
ramp_out = np.linspace(1, 0, ramp_n)
master[:ramp_n] *= ramp_in[:, None]
master[-ramp_n:] *= ramp_out[:, None]

out_int16 = (np.clip(master, -0.98, 0.98) * 32767.0).astype(np.int16)
wavfile.write(OUT_MIX, sr, out_int16)
print(f"SUCCESS: Generated layered master audio mix -> {OUT_MIX} ({duration:.2f}s, {total_frames} frames)")
