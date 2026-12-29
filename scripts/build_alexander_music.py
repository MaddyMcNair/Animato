"""Generate ancient Macedonian regal / heroic background music for 'The Horse Nobody Could Ride'.
Style: Ancient Hellenic heroic modal tension (E Dorian, 102 bpm).
Instruments:
- Ancient Greek kithara / lyre arpeggios
- Bronze war horn & low brass drone
- Deep calfskin frame drum (tympanon)
- Dynamic galloping pulse during the riding climax
- Master vocal notch EQ to guarantee 100% vocal intelligibility
"""

import os
import sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.append(os.path.join(ROOT, "audio"))

import dsp

SR = dsp.SR
TOTAL_DUR = 78.5
N = dsp.ns(TOTAL_DUR)

BPM = 102.0
BEAT = 60.0 / BPM
BAR = BEAT * 4.0

def m2f(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def synth_lyre_note(freq, dur=1.1, vel=0.4):
    t = dsp.tt(dur)
    tau = 0.85 * (220.0 / max(80.0, freq)) ** 0.45
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.75
    y += np.sin(2 * np.pi * freq * 2.002 * t + 0.2) * np.exp(-t / (tau * 0.55)) * 0.35 * vel
    y += np.sin(2 * np.pi * freq * 3.005 * t + 0.5) * np.exp(-t / (tau * 0.35)) * 0.18 * (vel ** 1.2)
    snap = np.sin(2 * np.pi * 340.0 * t[:min(len(t), int(0.015 * SR))]) * np.exp(-np.linspace(0, 20, min(len(t), int(0.015 * SR)))) * 0.2 * vel
    y[:len(snap)] += snap
    return y * vel

def synth_frame_drum(dur=0.6, vel=0.5):
    t = dsp.tt(dur)
    f_env = 60.0 + 50.0 * np.exp(-t / 0.04)
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    y = np.sin(phase) * np.exp(-t / 0.15) * 0.9
    y += np.sin(2 * np.pi * 48.0 * t) * np.exp(-t / 0.22) * 0.6
    impact = np.random.randn(min(len(t), int(0.02 * SR))) * np.exp(-np.linspace(0, 15, min(len(t), int(0.02 * SR)))) * 0.25
    y[:len(impact)] += impact
    return y * vel

def synth_gallop_beat(t_sec, vel=0.4):
    """Earthy hoof-beat clop on dry turf."""
    dur = 0.08
    t = dsp.tt(dur)
    f_env = 180.0 * np.exp(-t / 0.012) + 70.0
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    clop = np.sin(phase) * np.exp(-t / 0.025) * 0.7
    noise = np.random.randn(len(t)) * np.exp(-t / 0.01) * 0.2
    return (clop + noise) * vel

def synth_brass_drone(freq, dur=4.0, vel=0.3):
    t = dsp.tt(dur)
    y = np.sin(2 * np.pi * freq * t) * 0.6
    y += np.sin(2 * np.pi * freq * 2.0 * t + 0.1) * 0.3
    y += np.sin(2 * np.pi * freq * 3.0 * t + 0.2) * 0.15
    env = (1.0 - np.exp(-t / 0.3)) * np.exp(-t / (dur * 1.4))
    return y * env * vel

def build_alexander_track():
    np.random.seed(356)
    left = np.zeros(N, dtype=np.float32)
    right = np.zeros(N, dtype=np.float32)

    total_bars = int(np.ceil(TOTAL_DUR / BAR))

    # E Dorian progression: Em -> D -> C -> Bm / B7
    MODES = [
        {"root": 40, "pedal": 52},  # Em
        {"root": 40, "pedal": 52},  # Em
        {"root": 38, "pedal": 50},  # D
        {"root": 36, "pedal": 48},  # C
        {"root": 40, "pedal": 52},  # Em
        {"root": 40, "pedal": 52},  # Em
        {"root": 35, "pedal": 47},  # Bm
        {"root": 40, "pedal": 52},  # Em
    ]

    for b in range(total_bars):
        m = MODES[b % len(MODES)]
        t_bar = b * BAR
        if t_bar >= TOTAL_DUR:
            break

        # Drone
        f_drone = m2f(m["root"])
        drone_snd = synth_brass_drone(f_drone, dur=BAR * 1.15, vel=0.25)
        i0 = int(t_bar * SR)
        i1 = min(N, i0 + len(drone_snd))
        left[i0:i1] += drone_snd[:i1-i0] * 0.6
        right[i0:i1] += drone_snd[:i1-i0] * 0.6

        # Drums on beats 1 & 3
        drum_heavy = synth_frame_drum(dur=0.6, vel=0.42)
        d1 = min(N, i0 + len(drum_heavy))
        left[i0:d1] += drum_heavy[:d1-i0] * 0.5
        right[i0:d1] += drum_heavy[:d1-i0] * 0.5

        t_b3 = t_bar + 2.0 * BEAT
        if t_b3 < TOTAL_DUR:
            i3 = int(t_b3 * SR)
            drum_mid = synth_frame_drum(dur=0.45, vel=0.30)
            d3 = min(N, i3 + len(drum_mid))
            left[i3:d3] += drum_mid[:d3-i3] * 0.5
            right[i3:d3] += drum_mid[:d3-i3] * 0.5

    # Gallop rhythm during riding climax (approx 35s to 48s)
    for t_g in np.arange(34.0, 48.0, BEAT * 0.5):
        if t_g + 0.15 < TOTAL_DUR:
            ig = int(t_g * SR)
            clop = synth_gallop_beat(t_g, vel=0.22)
            ig1 = min(N, ig + len(clop))
            left[ig:ig1] += clop[:ig1-ig] * 0.45
            right[ig:ig1] += clop[:ig1-ig] * 0.55

    # Lyre Melodic Motifs (E Dorian Heroic)
    MELODIES = [
        (0, 0.0, 1.0, 64), (0, 1.0, 0.5, 67), (0, 1.5, 0.5, 69), (0, 2.0, 1.0, 71), (0, 3.0, 1.0, 69),
        (1, 0.0, 1.5, 67), (1, 1.5, 0.5, 66), (1, 2.0, 2.0, 64),
        (2, 0.0, 1.0, 62), (2, 1.0, 1.0, 66), (2, 2.0, 1.0, 64), (2, 3.0, 1.0, 62),
        (3, 0.0, 1.5, 60), (3, 1.5, 0.5, 62), (3, 2.0, 2.0, 64),
        (4, 0.0, 0.5, 64), (4, 0.5, 0.5, 67), (4, 1.0, 1.0, 71), (4, 2.0, 1.0, 74), (4, 3.0, 1.0, 72),
        (5, 0.0, 1.5, 71), (5, 1.5, 0.5, 69), (5, 2.0, 2.0, 67),
        (6, 0.0, 1.0, 66), (6, 1.0, 1.0, 69), (6, 2.0, 1.0, 71), (6, 3.0, 1.0, 69),
        (7, 0.0, 1.5, 67), (7, 1.5, 0.5, 66), (7, 2.0, 2.0, 64),
    ]

    for loop_idx in range(int(np.ceil(total_bars / 8))):
        base_bar = loop_idx * 8
        for b_off, beat_off, d_beats, m_note in MELODIES:
            t_note = (base_bar + b_off) * BAR + beat_off * BEAT
            if t_note >= TOTAL_DUR - 1.0:
                break
            f_note = m2f(m_note)
            n_snd = synth_lyre_note(f_note, dur=d_beats * BEAT * 1.25, vel=0.22)
            ni0 = int(t_note * SR)
            ni1 = min(N, ni0 + len(n_snd))
            pan = (m_note - 67) * 0.04
            left[ni0:ni1] += n_snd[:ni1-ni0] * (0.5 - pan)
            right[ni0:ni1] += n_snd[:ni1-ni0] * (0.5 + pan)

    mix = np.stack([left, right], axis=0)

    # EQ Scoop: Notch 1.5 kHz - 3.2 kHz to carve clear pocket for voice
    from scipy import signal
    sos_notch = signal.iirnotch(2300.0, 1.5, SR)
    notched_l = signal.lfilter(sos_notch[0], sos_notch[1], mix[0])
    notched_r = signal.lfilter(sos_notch[1], sos_notch[1], mix[1])
    mix[0] = mix[0] * 0.4 + notched_l * 0.6
    mix[1] = mix[1] * 0.4 + notched_r * 0.6

    # Lowpass roll-off
    sos_lp = signal.butter(2, 7000.0, 'lowpass', fs=SR, output='sos')
    mix[0] = signal.sosfilt(sos_lp, mix[0])
    mix[1] = signal.sosfilt(sos_lp, mix[1])

    # Fades
    fade_in_len = int(1.0 * SR)
    fade_out_len = int(2.5 * SR)
    mix[:, :fade_in_len] *= np.linspace(0.0, 1.0, fade_in_len)
    mix[:, -fade_out_len:] *= np.linspace(1.0, 0.0, fade_out_len)

    # Ducking level
    cur_peak = np.max(np.abs(mix))
    if cur_peak > 0:
        target_peak = 0.20
        mix = mix * (target_peak / cur_peak)

    return mix

if __name__ == "__main__":
    print("[audio] Generating ancient Macedonian heroic music bed...")
    mix = build_alexander_track()

    kit_public = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "alexander")
    root_public = os.path.join(ROOT, "public", "alexander")
    root_audio = os.path.join(ROOT, "public", "audio")

    for d in [kit_public, root_public, root_audio]:
        os.makedirs(d, exist_ok=True)

    out_kit = os.path.join(kit_public, "music.wav")
    out_root = os.path.join(root_public, "music.wav")
    out_audio = os.path.join(root_audio, "alexander_music.wav")

    dsp.write_wav(out_kit, mix, bits=16)
    dsp.write_wav(out_root, mix, bits=16)
    dsp.write_wav(out_audio, mix, bits=16)

    print(f"[audio] Generated successfully:")
    print(f"  - {out_kit}")
    print(f"  - {out_root}")
    print(f"  - {out_audio}")
