import os
import sys
import json
import wave
import subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import dsp
import instruments as I

SR = dsp.SR
VOICE_PATH = os.path.join(os.path.dirname(HERE), "voice", "batbomb", "voice.wav")
PUB_AUDIO = os.path.join(os.path.dirname(HERE), "public", "audio", "voice.wav")
MIX_WAV = os.path.join(HERE, "mix.wav")

def load_voice():
    with wave.open(VOICE_PATH, 'rb') as w:
        sr = w.getframerate()
        n = w.getnframes()
        data = np.frombuffer(w.readframes(n), dtype=np.int32).astype(np.float64) / 2147483648.0
        data = data.reshape(-1, 2)
        return data, sr

def synth_sfx_whoosh(dur=0.45, center_freq=700, f_end=300, amp=0.15):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise = np.random.uniform(-1, 1, len(t))
    env = np.sin(np.pi * (t / dur)) ** 2
    freq = np.linspace(center_freq, f_end, len(t))
    mod = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    out = (noise * 0.6 + mod * 0.25) * env * amp
    return np.column_stack([out, out])

def synth_sfx_pop(dur=0.08, f0=800, f1=160, amp=0.18):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = np.geomspace(f0, f1, len(t))
    phase = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 65)
    out = np.sin(phase) * env * amp
    return np.column_stack([out, out])

def synth_sfx_clank(dur=0.35, f=1400, amp=0.16):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    out = np.sin(2 * np.pi * f * t) * np.exp(-t * 30) + np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t * 45) * 0.5
    out *= amp
    return np.column_stack([out, out])

def synth_sfx_stamp(dur=0.4, amp=0.25):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    thud = np.sin(2 * np.pi * 90 * t) * np.exp(-t * 25)
    crack = np.random.uniform(-1, 1, len(t)) * np.exp(-t * 80) * 0.6
    out = (thud + crack) * amp
    return np.column_stack([out, out])

def synth_sfx_crackle(dur=6.0, density=40, amp=0.14):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    out = np.zeros(len(t), dtype=np.float64)
    n_clicks = int(dur * density)
    times = np.random.randint(0, len(t) - 600, n_clicks)
    for idx in times:
        click_len = np.random.randint(60, 350)
        cf = np.random.uniform(1200, 4800)
        ct = np.linspace(0, click_len / SR, click_len)
        click = np.sin(2 * np.pi * cf * ct) * np.exp(-ct * 350) * np.random.uniform(0.3, 1.0)
        out[idx:idx+click_len] += click
    out *= amp
    return np.column_stack([out, out])

def build():
    voice, sr = load_voice()
    total_len = len(voice)
    total_dur = total_len / sr
    print(f"Building sound mix for duration {total_dur:.2f}s ({total_len} samples)...")

    # 1. Synthesize Comedic Military Tension March Music Bed
    # Tempo = 116 BPM (1 beat = ~0.517s)
    bpm = 116.0
    beat_sec = 60.0 / bpm
    n_beats = int(total_dur / beat_sec)
    music_stereo = np.zeros((total_len, 2), dtype=np.float64)

    # Chords (Bb major progression: Bb -> Gm -> Eb -> F7)
    bass_notes = [46, 43, 39, 41]  # MIDI notes Bb1, G1, Eb1, F1
    chord_notes = [
        [58, 62, 65],  # Bb major
        [55, 58, 62],  # G minor
        [51, 55, 58],  # Eb major
        [53, 57, 60]   # F major
    ]

    for b in range(n_beats):
        t_sec = b * beat_sec
        s_idx = int(t_sec * SR)
        if s_idx >= total_len:
            break

        # Stop music during the dramatic pause right before the final reveal!
        # Line 24 ends around 86.5s, Line 25 starts at 87.0s
        if 85.5 <= t_sec <= 87.5:
            continue

        bar = b // 4
        beat_in_bar = b % 4
        ch_idx = bar % 4

        # Bass on beats 0 and 2 (Oom-pah)
        if beat_in_bar in (0, 2):
            root_midi = bass_notes[ch_idx] + (7 if beat_in_bar == 2 else 0)
            f_bass = I.m2f(root_midi)
            tuba_hit = I.brass(f_bass, dur=0.35, vel=0.55, kind="tuba")
            end_idx = min(total_len, s_idx + len(tuba_hit))
            chunk_len = end_idx - s_idx
            music_stereo[s_idx:end_idx, 0] += tuba_hit[:chunk_len] * 0.45
            music_stereo[s_idx:end_idx, 1] += tuba_hit[:chunk_len] * 0.45

        # Afterbeat chords on beats 1 and 3 (Pah)
        if beat_in_bar in (1, 3):
            for m in chord_notes[ch_idx]:
                f_mid = I.m2f(m)
                horn_hit = I.brass(f_mid, dur=0.22, vel=0.35, kind="horn")
                end_idx = min(total_len, s_idx + len(horn_hit))
                chunk_len = end_idx - s_idx
                music_stereo[s_idx:end_idx, 0] += horn_hit[:chunk_len] * 0.25
                music_stereo[s_idx:end_idx, 1] += horn_hit[:chunk_len] * 0.28

        # Light acoustic glockenspiel accents every 2 bars
        if b % 8 == 0:
            glock_hit = I.glock(I.m2f(74), vel=0.4, dur=0.8)
            end_idx = min(total_len, s_idx + len(glock_hit))
            chunk_len = end_idx - s_idx
            music_stereo[s_idx:end_idx, 0] += glock_hit[:chunk_len] * 0.20
            music_stereo[s_idx:end_idx, 1] += glock_hit[:chunk_len] * 0.22

    # 2. Dynamic Ducking: duck music by -20 dB during speech
    # Speech envelope
    voice_env = np.abs(voice[:, 0]) + np.abs(voice[:, 1])
    win_len = int(SR * 0.08)
    smooth_env = np.convolve(voice_env, np.ones(win_len)/win_len, mode='same')
    duck_gain = 1.0 - 0.78 * np.clip(smooth_env * 4.5, 0.0, 1.0)
    music_stereo[:, 0] *= duck_gain * 0.18 # Ducked under speech (~ -20 dB)
    music_stereo[:, 1] *= duck_gain * 0.18

    # 3. Add Foley Sound Effects at exact story timestamps
    sfx_stereo = np.zeros((total_len, 2), dtype=np.float64)

    def add_sfx(sfx_arr, start_sec):
        s_idx = int(start_sec * SR)
        e_idx = min(total_len, s_idx + len(sfx_arr))
        chunk_len = e_idx - s_idx
        sfx_stereo[s_idx:e_idx] += sfx_arr[:chunk_len]

    # S1: Hook bat raise whoosh (1.2s)
    add_sfx(synth_sfx_whoosh(0.4, 600, 250, 0.14), 1.2)
    # S2: Bat swarm flutter whooshes (8.5s, 10.5s)
    add_sfx(synth_sfx_whoosh(0.5, 800, 350, 0.12), 8.5)
    add_sfx(synth_sfx_whoosh(0.6, 900, 300, 0.12), 10.5)
    # S3: Coins clink & question pop (13.5s, 21.5s)
    add_sfx(synth_sfx_clank(0.25, 1800, 0.16), 13.5)
    add_sfx(synth_sfx_pop(0.08, 900, 200, 0.18), 21.5)
    # S5: President stamp slam (30.5s)
    add_sfx(synth_sfx_stamp(0.4, 0.28), 30.5)
    # S7: Fridge door / tray slide (40.5s, 43.5s)
    add_sfx(synth_sfx_clank(0.3, 750, 0.15), 40.5)
    # S8: Bomb drop whoosh (49.0s)
    add_sfx(synth_sfx_whoosh(0.7, 500, 180, 0.20), 49.0)
    # S11: Swarm breakout whoosh (78.0s)
    add_sfx(synth_sfx_whoosh(0.8, 850, 300, 0.18), 78.0)
    # S12: Explosions & fire crackle (84.5s through end)
    add_sfx(synth_sfx_pop(0.12, 500, 80, 0.35), 84.5)
    add_sfx(synth_sfx_pop(0.12, 600, 90, 0.32), 85.2)
    add_sfx(synth_sfx_crackle(8.5, 45, 0.18), 85.0)

    # 4. Master Mix = Voice + Ducked Music + Foley SFX
    raw_mix = voice * 0.95 + music_stereo + sfx_stereo

    # Write temporary mix wav
    raw_path = os.path.join(HERE, "raw_mix.wav")
    with wave.open(raw_path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        clipped = np.clip(raw_mix, -0.98, 0.98)
        w.writeframes((clipped * 32767.0).astype(np.int16).tobytes())

    # 5. Broadcast Normalization via ffmpeg loudnorm (-14.9 LUFS, True Peak < -1.0 dBFS)
    print("Normalizing to -14.9 LUFS integrated loudness...")
    cmd = [
        "ffmpeg", "-y", "-i", raw_path,
        "-af", "loudnorm=I=-14.9:LRA=7.0:TP=-1.5",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le",
        MIX_WAV
    ]
    subprocess.run(cmd, check=True)

    # Copy to public/audio/voice.wav for Remotion
    cmd_pub = [
        "ffmpeg", "-y", "-i", MIX_WAV,
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le",
        PUB_AUDIO
    ]
    subprocess.run(cmd_pub, check=True)

    print(f"Master mix saved to {MIX_WAV} and {PUB_AUDIO}!")

if __name__ == "__main__":
    build()
