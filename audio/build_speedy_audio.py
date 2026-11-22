import os
import sys
import json
import wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VOICE_PATH = os.path.join(ROOT, "public", "audio", "speedy_voice.wav")
MIX_PATH = os.path.join(ROOT, "public", "audio", "speedy_mix.wav")
SR = 48000

def load_voice():
    with wave.open(VOICE_PATH, 'rb') as w:
        sr = w.getframerate()
        n = w.getnframes()
        data = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float64) / 32768.0
        data = data.reshape(-1, 2)
        return data, sr

def synth_kick(dur=0.18):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = np.geomspace(140, 42, len(t))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 28)
    return np.sin(phase) * env * 0.35

def synth_snare(dur=0.15):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise = np.random.uniform(-1, 1, len(t)) * np.exp(-t * 35)
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 45)
    return (noise * 0.7 + tone * 0.3) * 0.22

def synth_hihat(dur=0.06, open_hh=False):
    d = 0.22 if open_hh else dur
    t = np.linspace(0, d, int(SR * d), endpoint=False)
    decay = 18 if open_hh else 70
    noise = np.random.uniform(-1, 1, len(t)) * np.exp(-t * decay)
    return noise * 0.12

def synth_pop(dur=0.12, f0=1200, f1=350):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = np.geomspace(f0, f1, len(t))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 45)
    return np.sin(phase) * env * 0.28

def synth_whoosh(dur=0.55, f_lo=200, f_hi=900, reverse=False):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f0, f1 = (f_hi, f_lo) if reverse else (f_lo, f_hi)
    freq = np.linspace(f0, f1, len(t))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    noise = np.random.uniform(-1, 1, len(t))
    env = np.sin(np.pi * (t / dur)) ** 2
    return (noise * 0.6 + np.sin(phase) * 0.4) * env * 0.22

def synth_chair_squeak(dur=0.45):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 1200 + 400 * np.sin(2 * np.pi * 14 * t)
    phase = 2 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * (t / dur)) * np.exp(-t * 4)
    return np.sin(phase) * env * 0.18

def synth_scissor_snip(dur=0.15):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise = np.random.uniform(-1, 1, len(t)) * np.exp(-t * 60)
    metallic = np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 50)
    return (noise * 0.7 + metallic * 0.5) * 0.25

def synth_chime(dur=0.8, base_f=1760):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    tone = np.sin(2 * np.pi * base_f * t) * np.exp(-t * 4.5)
    harm = np.sin(2 * np.pi * base_f * 2.01 * t) * np.exp(-t * 7.0) * 0.4
    return (tone + harm) * 0.20

def synth_confetti_blast(dur=1.4):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    thump = np.sin(2 * np.pi * 75 * t) * np.exp(-t * 18) * 0.45
    crack = np.random.uniform(-1, 1, len(t)) * np.exp(-t * 30) * 0.35
    shimmer = np.sin(2 * np.pi * 3600 * t) * np.exp(-t * 4) * np.random.uniform(0.5, 1, len(t)) * 0.18
    return (thump + crack + shimmer) * 0.38

def synth_crowd_cheer(dur=4.0):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise = np.random.uniform(-1, 1, len(t))
    env = np.sin(np.pi * (t / dur)) ** 1.5
    f1 = np.sin(2 * np.pi * 440 * t) * 0.15
    f2 = np.sin(2 * np.pi * 660 * t) * 0.12
    return (noise * 0.5 + f1 + f2) * env * 0.25

def build():
    voice, sr = load_voice()
    total_len = len(voice)
    total_dur = total_len / sr
    print(f"[Mix] Loaded voice: {total_dur:.2f}s ({total_len} samples @ {sr}Hz)")

    # 1. Synthesize Upbeat Gaming Synth-Pop Music Bed
    # Tempo = 124 BPM (1 beat = ~0.4839s, 1 bar = ~1.935s)
    bpm = 124.0
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4
    n_beats = int(total_dur / beat_sec)

    music = np.zeros(total_len, dtype=np.float64)

    # Chords progression: C maj (C4, E4, G4) -> Am (A3, C4, E4) -> F maj (F3, A3, C4) -> G maj (G3, B3, D4)
    chords = [
        [261.63, 329.63, 392.00], # C
        [220.00, 261.63, 329.63], # Am
        [174.61, 220.00, 261.63], # F
        [196.00, 246.94, 293.66], # G
    ]
    bass_notes = [65.41, 55.00, 43.65, 49.00] # C2, A1, F1, G1

    for b in range(n_beats):
        t_sec = b * beat_sec
        s_idx = int(t_sec * SR)
        if s_idx >= total_len:
            break

        # Stop beat completely during Line 12 ("Ten.") awkward silence: 31.8s - 33.8s!
        if 31.8 <= t_sec <= 33.8:
            continue
        # Stop beat during the dramatic pause before reveal: 65.1s - 65.6s!
        if 65.1 <= t_sec <= 65.6:
            continue

        bar_idx = int(t_sec / bar_sec) % len(chords)
        chord = chords[bar_idx]
        bass_f = bass_notes[bar_idx]

        beat_in_bar = b % 4

        # Kick on 1 and 3
        if beat_in_bar in [0, 2]:
            k = synth_kick()
            end = min(total_len, s_idx + len(k))
            music[s_idx:end] += k[:end - s_idx]

        # Snare on 2 and 4
        if beat_in_bar in [1, 3]:
            sn = synth_snare()
            end = min(total_len, s_idx + len(sn))
            music[s_idx:end] += sn[:end - s_idx]

        # Hi-hat on every 8th note
        hh = synth_hihat(open_hh=(beat_in_bar == 2))
        end = min(total_len, s_idx + len(hh))
        music[s_idx:end] += hh[:end - s_idx]

        h2_idx = s_idx + int(beat_sec * 0.5 * SR)
        if h2_idx < total_len:
            hh2 = synth_hihat()
            end2 = min(total_len, h2_idx + len(hh2))
            music[h2_idx:end2] += hh2[:end2 - h2_idx]

        # Synth bass note
        dur_b = beat_sec * 0.85
        tb = np.linspace(0, dur_b, int(SR * dur_b), endpoint=False)
        bass_wave = np.sin(2 * np.pi * bass_f * tb) * np.exp(-tb * 3.5) * 0.18
        end = min(total_len, s_idx + len(bass_wave))
        music[s_idx:end] += bass_wave[:end - s_idx]

        # Soft keyboard plucks on offbeats
        for cf in chord:
            dur_c = beat_sec * 0.5
            tc = np.linspace(0, dur_c, int(SR * dur_c), endpoint=False)
            ch_wave = np.sin(2 * np.pi * cf * tc) * np.exp(-tc * 6.0) * 0.05
            end = min(total_len, s_idx + len(ch_wave))
            music[s_idx:end] += ch_wave[:end - s_idx]

    # Convert music to stereo with subtle width
    music_stereo = np.column_stack([music * 0.95, music * 1.05])

    # 2. Add SFX Cues at Exact Timeline Events
    sfx_stereo = np.zeros((total_len, 2), dtype=np.float64)

    def add_sfx(t_sec, audio_mono, gain=1.0, pan=0.0):
        s_idx = int(t_sec * SR)
        if s_idx >= total_len:
            return
        end = min(total_len, s_idx + len(audio_mono))
        chunk = audio_mono[:end - s_idx] * gain
        left = chunk * (0.5 - pan * 0.5)
        right = chunk * (0.5 + pan * 0.5)
        sfx_stereo[s_idx:end, 0] += left
        sfx_stereo[s_idx:end, 1] += right

    # S1 (0.0s - 3.2s): Desk counter beep
    add_sfx(1.8, synth_pop(f0=1400, f1=900), gain=0.6, pan=-0.2)

    # S2 (3.2s - 9.4s): Footsteps & skidding
    add_sfx(7.1, synth_whoosh(dur=0.4, f_lo=180, f_hi=650), gain=0.7, pan=0.3)

    # S3 (9.5s - 14.0s): Click & channel pop
    add_sfx(9.8, synth_pop(f0=1600, f1=400), gain=0.8, pan=0.0)
    add_sfx(10.2, synth_chime(dur=0.6, base_f=2093), gain=0.6, pan=0.2)

    # S4 (14.1s - 15.6s): Tumbleweed rustle
    add_sfx(14.3, synth_whoosh(dur=0.65, f_lo=150, f_hi=450), gain=0.5, pan=0.0)

    # S5 (15.8s - 20.8s): Megaphone whoosh & notification pops
    add_sfx(16.2, synth_whoosh(dur=0.7, f_lo=200, f_hi=1100), gain=0.75, pan=0.0)
    add_sfx(19.3, synth_pop(f0=900, f1=180), gain=0.7, pan=-0.3)
    add_sfx(19.6, synth_pop(f0=850, f1=170), gain=0.7, pan=0.3)

    # S6 (20.9s - 23.8s): Gentle car road glide
    add_sfx(21.2, synth_whoosh(dur=0.8, f_lo=120, f_hi=380), gain=0.5, pan=-0.2)

    # S7 (24.0s - 33.9s): Chair squeak on line 12 freeze!
    add_sfx(32.2, synth_chair_squeak(dur=0.45), gain=0.9, pan=0.1)

    # S8 (33.9s - 40.0s): Scissor snip & glowing 15s chime
    add_sfx(36.1, synth_scissor_snip(dur=0.18), gain=0.85, pan=-0.1)
    add_sfx(36.3, synth_chime(dur=1.0, base_f=2349), gain=0.8, pan=0.1)

    # S9 (40.2s - 45.4s): Phone wave notifications
    add_sfx(40.5, synth_pop(f0=1800, f1=900), gain=0.55, pan=-0.4)
    add_sfx(41.1, synth_pop(f0=2100, f1=1000), gain=0.6, pan=0.0)
    add_sfx(41.7, synth_pop(f0=2400, f1=1200), gain=0.65, pan=0.4)

    # S10 (45.5s - 50.6s): Rising chart whoosh & elevator chimes
    add_sfx(45.8, synth_whoosh(dur=0.6, f_lo=180, f_hi=900), gain=0.7, pan=0.0)
    add_sfx(47.2, synth_chime(dur=0.6, base_f=1760), gain=0.65, pan=0.1)
    add_sfx(49.2, synth_chime(dur=0.8, base_f=2637), gain=0.8, pan=0.2)

    # S11 (50.8s - 53.0s): Stadium tunnel reverb whoosh
    add_sfx(51.0, synth_whoosh(dur=0.85, f_lo=140, f_hi=600), gain=0.8, pan=0.0)

    # S12 (53.2s - 61.0s): Globe spin & Indonesia 1M cheer
    add_sfx(53.4, synth_whoosh(dur=0.75, f_lo=200, f_hi=850), gain=0.7, pan=0.0)
    add_sfx(57.5, synth_crowd_cheer(dur=3.5), gain=0.6, pan=0.0)

    # S13 (61.2s - 65.1s): 21st birthday candle blow & chime
    add_sfx(62.8, synth_whoosh(dur=0.45, f_lo=400, f_hi=150), gain=0.55, pan=0.0)
    add_sfx(63.2, synth_chime(dur=1.1, base_f=1975), gain=0.75, pan=0.0)

    # S14 FINALE (65.64s - 69.0s): Confetti Cannon BANG & Massive Stadium Cheer!
    add_sfx(65.64, synth_confetti_blast(dur=2.0), gain=1.2, pan=0.0)
    add_sfx(65.80, synth_crowd_cheer(dur=3.2), gain=0.9, pan=0.0)

    # 3. Master Ducking & Final Level Mixing
    # Duck music slightly under voice
    voice_env = np.abs(voice[:, 0]) + np.abs(voice[:, 1])
    voice_smooth = np.convolve(voice_env, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode='same')
    duck_gain = np.clip(1.0 - voice_smooth * 1.4, 0.45, 1.0)
    ducked_music = music_stereo * np.column_stack([duck_gain, duck_gain]) * 0.42

    final_mix = voice * 0.95 + ducked_music + sfx_stereo * 0.85

    # Peak limiter / soft clipping to avoid any distortion
    peak = np.max(np.abs(final_mix))
    if peak > 0.94:
        final_mix = final_mix * (0.94 / peak)
    print(f"[Mix] Master Peak Level: {np.max(np.abs(final_mix)):.3f}")

    # Export to WAV
    int_data = (final_mix * 32767).astype(np.int16)
    with wave.open(MIX_PATH, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(int_data.tobytes())

    print(f"[Mix] Saved Master Audio Mix: {MIX_PATH} ({len(int_data)} frames, {total_dur:.2f}s)")

if __name__ == "__main__":
    build()
