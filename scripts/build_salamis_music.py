"""Generate ancient Mediterranean / Greek epic martial tension background music for the Salamis short.
Style: Ancient Aegean modal tension (D Dorian / Phrygian, 96 bpm, 4/4 time).
Instruments:
- Deep Greek frame drum (tympanon / davul) keeping a steady war-pulse cadence
- Plucked lyre / bouzouki modal motif dancing above the waves
- Low resonant brass drone / dark cello pedal tone on D and A
- Subtle ocean spray / water swell ambience
- Ducked with vocal presence scoop so voiceover is 100% crisp and intelligible.
Duration: 70.0 seconds.
"""

import os
import sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.append(os.path.join(ROOT, "audio"))

import dsp

SR = dsp.SR
TOTAL_DUR = 76.5
N = dsp.ns(TOTAL_DUR)

BPM = 96.0
BEAT = 60.0 / BPM
BAR = BEAT * 4.0

def m2f(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def synth_lyre_note(freq, dur=1.2, vel=0.4):
    """Plucked gut-string ancient Greek lyre note with subtle harmonic overtones."""
    t = dsp.tt(dur)
    tau = 0.85 * (220.0 / max(80.0, freq)) ** 0.45
    # Pluck impulse + harmonics
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.75
    y += np.sin(2 * np.pi * freq * 2.002 * t + 0.2) * np.exp(-t / (tau * 0.55)) * 0.35 * vel
    y += np.sin(2 * np.pi * freq * 3.005 * t + 0.5) * np.exp(-t / (tau * 0.35)) * 0.18 * (vel ** 1.2)
    y += np.sin(2 * np.pi * freq * 4.010 * t + 0.8) * np.exp(-t / (tau * 0.22)) * 0.08 * (vel ** 1.4)
    # Plectrum snap
    snap = np.sin(2 * np.pi * 320.0 * t[:min(len(t), int(0.015 * SR))]) * np.exp(-np.linspace(0, 20, min(len(t), int(0.015 * SR)))) * 0.2 * vel
    y[:len(snap)] += snap
    return y * vel

def synth_frame_drum(dur=0.6, vel=0.5):
    """Deep wooden frame drum (tympanon) with taut calfskin resonant head."""
    t = dsp.tt(dur)
    # Pitch drop from 95 Hz to 52 Hz
    f_env = 52.0 + 43.0 * np.exp(-t / 0.04)
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    y = np.sin(phase) * np.exp(-t / 0.16) * 0.9
    # Sub-bass thump
    y += np.sin(2 * np.pi * 42.0 * t) * np.exp(-t / 0.22) * 0.6
    # Mallet impact noise
    impact = np.random.randn(min(len(t), int(0.02 * SR))) * np.exp(-np.linspace(0, 15, min(len(t), int(0.02 * SR)))) * 0.25
    y[:len(impact)] += impact
    return y * vel

def synth_brass_drone(freq, dur=4.0, vel=0.3):
    """Low ancient war horn / dark drone sustain."""
    t = dsp.tt(dur)
    y = np.sin(2 * np.pi * freq * t) * 0.6
    y += np.sin(2 * np.pi * freq * 2.0 * t + 0.1) * 0.3
    y += np.sin(2 * np.pi * freq * 3.0 * t + 0.2) * 0.15
    # Slow breathing swell
    env = (1.0 - np.exp(-t / 0.4)) * np.exp(-t / (dur * 1.5))
    return y * env * vel

def build_salamis_track():
    np.random.seed(480)
    left = np.zeros(N, dtype=np.float32)
    right = np.zeros(N, dtype=np.float32)

    total_bars = int(np.ceil(TOTAL_DUR / BAR))

    # Chords/Modal progression in D Minor / D Dorian
    # Dm (D, F, A) -> C (C, E, G) -> Bb (Bb, D, F) -> A (A, C#, E)
    MODES = [
        {"root": 38, "pedal": 50, "harm": [57, 62, 65]},       # Dm
        {"root": 38, "pedal": 50, "harm": [57, 62, 65]},       # Dm
        {"root": 36, "pedal": 48, "harm": [55, 60, 64]},       # C
        {"root": 34, "pedal": 46, "harm": [53, 58, 62]},       # Bb
        {"root": 38, "pedal": 50, "harm": [57, 62, 65]},       # Dm
        {"root": 38, "pedal": 50, "harm": [57, 62, 65]},       # Dm
        {"root": 33, "pedal": 45, "harm": [57, 61, 64]},       # A maj
        {"root": 38, "pedal": 50, "harm": [57, 62, 65]},       # Dm
    ]

    # 1. Low Drone & War Drums
    for b in range(total_bars):
        m = MODES[b % len(MODES)]
        t_bar = b * BAR
        if t_bar >= TOTAL_DUR:
            break

        # Low drone note across each measure
        f_drone = m2f(m["root"])
        drone_snd = synth_brass_drone(f_drone, dur=BAR * 1.2, vel=0.28)
        i0 = int(t_bar * SR)
        i1 = min(N, i0 + len(drone_snd))
        left[i0:i1] += drone_snd[:i1-i0] * 0.6
        right[i0:i1] += drone_snd[:i1-i0] * 0.6

        # Drums on beats 1, 2.5, 3, 4
        # Beat 1: Heavy downbeat frame drum
        drum_heavy = synth_frame_drum(dur=0.7, vel=0.45)
        d1 = min(N, i0 + len(drum_heavy))
        left[i0:d1] += drum_heavy[:d1-i0] * 0.55
        right[i0:d1] += drum_heavy[:d1-i0] * 0.55

        # Beat 3: Secondary pulse
        t_b3 = t_bar + 2.0 * BEAT
        if t_b3 < TOTAL_DUR:
            i3 = int(t_b3 * SR)
            drum_mid = synth_frame_drum(dur=0.5, vel=0.32)
            d3 = min(N, i3 + len(drum_mid))
            left[i3:d3] += drum_mid[:d3-i3] * 0.5
            right[i3:d3] += drum_mid[:d3-i3] * 0.5

        # Light rim / wooden oar tap on offbeats (beats 2 & 4)
        for ob in [1.0, 3.0]:
            t_o = t_bar + ob * BEAT
            if t_o < TOTAL_DUR:
                io = int(t_o * SR)
                t_tap = dsp.tt(0.06)
                tap = np.sin(2 * np.pi * 680.0 * t_tap) * np.exp(-t_tap / 0.015) * 0.08
                to1 = min(N, io + len(tap))
                left[io:to1] += tap[:to1-io] * 0.3
                right[io:to1] += tap[:to1-io] * 0.5

    # 2. Lyre Melodic Motifs (Ancient Aegean Riff)
    # (bar_offset, beat_offset, dur_beats, midi_note)
    MELODIES = [
        # Phrase A (Dm tension)
        (0, 0.0, 1.0, 62), (0, 1.0, 0.5, 65), (0, 1.5, 0.5, 67), (0, 2.0, 1.0, 69), (0, 3.0, 1.0, 67),
        (1, 0.0, 1.5, 65), (1, 1.5, 0.5, 64), (1, 2.0, 2.0, 62),
        # Phrase B (Descent to C & Bb)
        (2, 0.0, 1.0, 60), (2, 1.0, 1.0, 64), (2, 2.0, 1.0, 62), (2, 3.0, 1.0, 60),
        (3, 0.0, 1.5, 58), (3, 1.5, 0.5, 60), (3, 2.0, 2.0, 62),
        # Phrase C (Rising Greek triumph)
        (4, 0.0, 0.5, 62), (4, 0.5, 0.5, 65), (4, 1.0, 1.0, 69), (4, 2.0, 1.0, 72), (4, 3.0, 1.0, 70),
        (5, 0.0, 1.5, 69), (5, 1.5, 0.5, 67), (5, 2.0, 2.0, 65),
        # Phrase D (Cadence on A -> D)
        (6, 0.0, 1.0, 64), (6, 1.0, 1.0, 67), (6, 2.0, 1.0, 69), (6, 3.0, 1.0, 67),
        (7, 0.0, 1.5, 65), (7, 1.5, 0.5, 64), (7, 2.0, 2.0, 62),
    ]

    for loop_idx in range(int(np.ceil(total_bars / 8))):
        base_bar = loop_idx * 8
        for b_off, beat_off, d_beats, m_note in MELODIES:
            t_note = (base_bar + b_off) * BAR + beat_off * BEAT
            if t_note >= TOTAL_DUR - 1.0:
                break
            f_note = m2f(m_note)
            n_snd = synth_lyre_note(f_note, dur=d_beats * BEAT * 1.3, vel=0.24)
            ni0 = int(t_note * SR)
            ni1 = min(N, ni0 + len(n_snd))
            pan = (m_note - 65) * 0.04
            left[ni0:ni1] += n_snd[:ni1-ni0] * (0.5 - pan)
            right[ni0:ni1] += n_snd[:ni1-ni0] * (0.5 + pan)

    # 3. Subtle sea breeze / Mediterranean wash
    t_full = dsp.tt(TOTAL_DUR)
    # Slow rolling 0.15 Hz sinusoidal volume swell of pinkish filtered noise
    wash_noise = np.random.randn(N)
    # Bandpass around 300 - 1200 Hz
    from scipy import signal
    sos_wash = signal.butter(2, [250.0, 1400.0], 'bandpass', fs=SR, output='sos')
    filtered_wash = signal.sosfilt(sos_wash, wash_noise)
    swell_env = 0.018 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.12 * t_full))
    left += filtered_wash * swell_env
    right += filtered_wash * swell_env * 0.9

    mix = np.stack([left, right], axis=0)

    # EQ Scoop: Notch 1.5 kHz - 3.2 kHz to carve clear pocket for voice
    sos_notch = signal.iirnotch(2400.0, 1.4, SR)
    notched_l = signal.lfilter(sos_notch[0], sos_notch[1], mix[0])
    notched_r = signal.lfilter(sos_notch[1], sos_notch[1], mix[1])
    mix[0] = mix[0] * 0.4 + notched_l * 0.6
    mix[1] = mix[1] * 0.4 + notched_r * 0.6

    # Gentle lowpass roll-off at 7.5 kHz
    sos_lp = signal.butter(2, 7500.0, 'lowpass', fs=SR, output='sos')
    mix[0] = signal.sosfilt(sos_lp, mix[0])
    mix[1] = signal.sosfilt(sos_lp, mix[1])

    # Fades
    fade_in_len = int(1.0 * SR)
    fade_out_len = int(2.5 * SR)
    mix[:, :fade_in_len] *= np.linspace(0.0, 1.0, fade_in_len)
    mix[:, -fade_out_len:] *= np.linspace(1.0, 0.0, fade_out_len)

    # Target volume: gentle background level (around -24 dB LUFS)
    cur_peak = np.max(np.abs(mix))
    if cur_peak > 0:
        target_peak = 0.22
        mix = mix * (target_peak / cur_peak)

    return mix

if __name__ == "__main__":
    print("[audio] Generating ancient Aegean tension music bed...")
    mix = build_salamis_track()

    kit_public = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "salamis")
    root_public = os.path.join(ROOT, "public", "salamis")
    root_audio = os.path.join(ROOT, "public", "audio")

    for d in [kit_public, root_public, root_audio]:
        os.makedirs(d, exist_ok=True)

    out_kit = os.path.join(kit_public, "music.wav")
    out_root = os.path.join(root_public, "music.wav")
    out_audio = os.path.join(root_audio, "salamis_music.wav")

    dsp.write_wav(out_kit, mix, bits=16)
    dsp.write_wav(out_root, mix, bits=16)
    dsp.write_wav(out_audio, mix, bits=16)

    print(f"[audio] Generated successfully:")
    print(f"  - {out_kit}")
    print(f"  - {out_root}")
    print(f"  - {out_audio}")
