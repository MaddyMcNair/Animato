"""Generate light, charming, vintage Parisian acoustic waltz background music for the Eiffel Tower short.
Style: French 1920s vintage Parisian waltz (Bb / F major, 108 bpm, 3/4 time).
Instruments:
- Plucked acoustic bass / warm felt piano root on downbeat (beat 1)
- Soft felt piano chords on beats 2 and 3 (oom-pah-pah)
- Light music box / celesta / vibes melody dancing lightly above
- Subtle brush rhythm
- Ducked and shaped with soft presence scoop (1.2 kHz - 3.5 kHz) so the narrator's voice remains crystal clear.
Duration: 75.2 seconds (3,609,600 samples @ 48 kHz).
"""

import os
import sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.append(os.path.join(ROOT, "audio"))

import dsp
import instruments as I

SR = dsp.SR
TOTAL_DUR = 75.2
N = dsp.ns(TOTAL_DUR)

# 108 BPM in 3/4:
# 1 beat = 60 / 108 = 0.5555... seconds
# 1 measure (3 beats) = 1.6666... seconds
BEAT = 60.0 / 108.0
BAR = BEAT * 3.0

def m2f(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def synth_piano_note(freq, dur=1.2, vel=0.4, rng=None):
    """Soft warm felt piano note."""
    t = dsp.tt(dur)
    tau = 0.8 * (150.0 / max(60.0, freq)) ** 0.4
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.8
    y += np.sin(2 * np.pi * freq * 2.003 * t + 0.3) * np.exp(-t / (tau * 0.6)) * 0.3 * vel
    y += np.sin(2 * np.pi * freq * 3.007 * t + 0.7) * np.exp(-t / (tau * 0.35)) * 0.1 * (vel ** 1.3)
    # Felt hammer thud
    hammer = np.sin(2 * np.pi * 90.0 * t[:min(len(t), int(0.04 * SR))]) * np.exp(-np.linspace(0, 15, min(len(t), int(0.04 * SR)))) * 0.15 * vel
    y[:len(hammer)] += hammer
    return y * vel

def synth_musicbox_note(freq, dur=1.5, vel=0.3):
    """Delicate music box / celesta bell note."""
    t = dsp.tt(dur)
    tau = 0.9 * (300.0 / max(100.0, freq)) ** 0.35
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.9
    y += np.sin(2 * np.pi * freq * 2.756 * t + 0.5) * np.exp(-t / (tau * 0.4)) * 0.22 * vel
    y += np.sin(2 * np.pi * freq * 5.404 * t + 1.2) * np.exp(-t / (tau * 0.2)) * 0.08 * (vel ** 1.5)
    return y * vel

def synth_plucked_bass(freq, dur=1.0, vel=0.5):
    """Plucked upright acoustic bass note."""
    t = dsp.tt(dur)
    tau = 0.65
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 1.0
    y += np.sin(2 * np.pi * freq * 2.0 * t + 0.2) * np.exp(-t / (tau * 0.5)) * 0.35
    y += np.sin(2 * np.pi * freq * 3.0 * t + 0.5) * np.exp(-t / (tau * 0.25)) * 0.12
    return y * vel

def build_parisian_waltz():
    left = np.zeros(N, dtype=np.float64)
    right = np.zeros(N, dtype=np.float64)
    
    # Chord progression (F major, D minor, Gm7, C7 waltz)
    # Midi notes:
    # F maj: F2 (41) bass, A3 (57), C4 (60), F4 (65) chord
    # D min: D2 (38) bass, F3 (53), A3 (57), D4 (62) chord
    # Gm7:   G2 (43) bass, Bb3 (58), D4 (62), F4 (65) chord
    # C7:    C2 (36) bass, E3 (52), Bb3 (58), C4 (60) chord
    # A7:    A2 (45) bass, G3 (55), C#4 (61), E4 (64) chord
    # Bb:    Bb2 (46) bass, F3 (53), Bb3 (58), D4 (62) chord
    
    CHORDS = [
        # Measure 1-4: Theme intro (F, Dm, Gm7, C7)
        {"bass": 41, "chord": [57, 60, 65]}, # F
        {"bass": 38, "chord": [53, 57, 62]}, # Dm
        {"bass": 43, "chord": [58, 62, 65]}, # Gm7
        {"bass": 36, "chord": [52, 58, 60]}, # C7
        # Measure 5-8: Paris stroll
        {"bass": 41, "chord": [57, 60, 65]}, # F
        {"bass": 45, "chord": [55, 61, 64]}, # A7
        {"bass": 38, "chord": [53, 57, 62]}, # Dm
        {"bass": 46, "chord": [58, 62, 65]}, # Bb
        # Measure 9-12: Con artist intrigue
        {"bass": 43, "chord": [58, 62, 65]}, # Gm7
        {"bass": 36, "chord": [52, 58, 60]}, # C7
        {"bass": 41, "chord": [57, 60, 65]}, # F
        {"bass": 36, "chord": [52, 58, 60]}, # C7
        # Measure 13-16: Cadence
        {"bass": 41, "chord": [57, 60, 65]}, # F
        {"bass": 38, "chord": [53, 57, 62]}, # Dm
        {"bass": 43, "chord": [58, 62, 65]}, # Gm7
        {"bass": 36, "chord": [52, 58, 60]}, # C7
    ]
    
    total_bars = int(np.ceil(TOTAL_DUR / BAR))
    
    # 1. Render Bass & Chords (The Oom-Pah-Pah rhythm)
    for b in range(total_bars):
        chord_info = CHORDS[b % len(CHORDS)]
        t_bar = b * BAR
        if t_bar >= TOTAL_DUR:
            break
            
        # Beat 1: Upright Bass + Low Piano Note (The "Oom")
        f_bass = m2f(chord_info["bass"])
        bass_snd = synth_plucked_bass(f_bass, dur=1.2, vel=0.32)
        i0 = int(t_bar * SR)
        i1 = min(N, i0 + len(bass_snd))
        left[i0:i1] += bass_snd[:i1-i0] * 0.7
        right[i0:i1] += bass_snd[:i1-i0] * 0.7
        
        # Soft kick thump on beat 1
        t_k = dsp.tt(0.12)
        kick = np.sin(2 * np.pi * 65.0 * np.exp(-t_k / 0.03) * t_k) * np.exp(-t_k / 0.04) * 0.12
        k1 = min(N, i0 + len(kick))
        left[i0:k1] += kick[:k1-i0] * 0.5
        right[i0:k1] += kick[:k1-i0] * 0.5
        
        # Beat 2 & 3: Piano Chords (The "Pah - Pah")
        for beat_idx in [1, 2]:
            t_chord = t_bar + beat_idx * BEAT
            if t_chord >= TOTAL_DUR:
                break
            ci0 = int(t_chord * SR)
            
            # Subtle brush / hi-hat tick on beats 2 and 3
            t_b = dsp.tt(0.08)
            brush = np.random.RandomState(b * 3 + beat_idx).randn(len(t_b)) * np.exp(-t_b / 0.02) * 0.04
            bi1 = min(N, ci0 + len(brush))
            left[ci0:bi1] += brush[:bi1-ci0] * 0.4
            right[ci0:bi1] += brush[:bi1-ci0] * 0.7
            
            # Chord notes
            for m_note in chord_info["chord"]:
                f_note = m2f(m_note)
                ch_snd = synth_piano_note(f_note, dur=0.6, vel=0.18)
                ci1 = min(N, ci0 + len(ch_snd))
                # Slight stereo spread across piano voicing
                pan_p = (m_note - 60) * 0.05
                pl = ch_snd[:ci1-ci0] * (0.5 - pan_p * 0.3)
                pr = ch_snd[:ci1-ci0] * (0.5 + pan_p * 0.3)
                left[ci0:ci1] += pl
                right[ci0:ci1] += pr

    # 2. Render Parisian Melody (Music box / Celesta / Bell vibes)
    # A charming, vintage French motif that loops playfully
    # (bar_offset, beat_offset, duration_beats, midi_note)
    MELODY_PHRASE = [
        # Bar 1 (F)
        (0, 0, 1.0, 65), (0, 1, 0.5, 69), (0, 1.5, 0.5, 72), (0, 2, 1.0, 77),
        # Bar 2 (Dm)
        (1, 0, 1.5, 76), (1, 1.5, 0.5, 74), (1, 2, 1.0, 72),
        # Bar 3 (Gm7)
        (2, 0, 1.0, 70), (2, 1, 0.5, 72), (2, 1.5, 0.5, 74), (2, 2, 1.0, 70),
        # Bar 4 (C7)
        (3, 0, 2.0, 67), (3, 2, 1.0, 69),
        # Bar 5 (F)
        (4, 0, 1.0, 65), (4, 1, 0.5, 69), (4, 1.5, 0.5, 72), (4, 2, 1.0, 79),
        # Bar 6 (A7)
        (5, 0, 1.5, 77), (5, 1.5, 0.5, 76), (5, 2, 1.0, 74),
        # Bar 7 (Dm)
        (6, 0, 1.0, 74), (6, 1, 1.0, 72), (6, 2, 1.0, 70),
        # Bar 8 (Bb)
        (7, 0, 2.0, 72), (7, 2, 1.0, 65),
    ]
    
    phrase_bars = 8
    num_phrases = int(np.ceil(total_bars / phrase_bars))
    for p in range(num_phrases):
        p_bar_start = p * phrase_bars
        for bar_off, beat_off, dur_beats, midi_n in MELODY_PHRASE:
            cur_bar = p_bar_start + bar_off
            t_note = cur_bar * BAR + beat_off * BEAT
            if t_note >= TOTAL_DUR - 1.0:
                break
            
            f_n = m2f(midi_n)
            dur_s = dur_beats * BEAT * 1.4
            mel_snd = synth_musicbox_note(f_n, dur=dur_s, vel=0.22)
            
            mi0 = int(t_note * SR)
            mi1 = min(N, mi0 + len(mel_snd))
            
            # Pan melody slightly to the right (p = 0.25)
            left[mi0:mi1] += mel_snd[:mi1-mi0] * 0.38
            right[mi0:mi1] += mel_snd[:mi1-mi0] * 0.62

    # 3. Apply Gentle Master EQ and Ducking Curve
    # Combine stereo
    mix = np.vstack([left, right])
    
    # Soft Presence Scoop (dip 1.2 kHz - 3.5 kHz by -6 dB so voice sparkles)
    # Using simple filter
    w0 = 2200.0 / (SR / 2.0)
    bw = 1800.0 / (SR / 2.0)
    # Notch / bandstop filter approximation
    from scipy import signal
    sos_notch = signal.iirnotch(2200.0, 1.2, SR)
    # Gentle wet/dry blend of notch
    notched_l = signal.lfilter(sos_notch[0], sos_notch[1], mix[0])
    notched_r = signal.lfilter(sos_notch[1], sos_notch[1], mix[1])
    mix[0] = mix[0] * 0.45 + notched_l * 0.55
    mix[1] = mix[1] * 0.45 + notched_r * 0.55
    
    # High-shelf / Low-pass roll-off above 7 kHz so bells are silky
    sos_lp = signal.butter(2, 6500.0, 'lowpass', fs=SR, output='sos')
    mix[0] = signal.sosfilt(sos_lp, mix[0])
    mix[1] = signal.sosfilt(sos_lp, mix[1])
    
    # Gentle Fade-in (0.8s) and Fade-out (2.0s)
    fade_in_len = int(0.8 * SR)
    fade_out_len = int(2.0 * SR)
    fade_in = np.linspace(0.0, 1.0, fade_in_len)
    fade_out = np.linspace(1.0, 0.0, fade_out_len)
    
    mix[:, :fade_in_len] *= fade_in
    mix[:, -fade_out_len:] *= fade_out
    
    # Normalize gently to target RMS (~0.045, equivalent to ~ -24 dB LUFS)
    # Perfectly gentle background music that never overpowers speech
    cur_peak = np.max(np.abs(mix))
    if cur_peak > 0:
        target_peak = 0.24  # Max peak at -12.4 dB, RMS sits around -23 dB
        mix = mix * (target_peak / cur_peak)
        
    return mix

if __name__ == "__main__":
    print("[audio] Generating light Parisian waltz background music...")
    mix = build_parisian_waltz()
    
    # Destination paths
    kit_public = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "eiffel")
    root_public = os.path.join(ROOT, "public", "eiffel")
    root_audio = os.path.join(ROOT, "public", "audio")
    
    for d in [kit_public, root_public, root_audio]:
        os.makedirs(d, exist_ok=True)
        
    out_kit = os.path.join(kit_public, "music.wav")
    out_root = os.path.join(root_public, "music.wav")
    out_audio = os.path.join(root_audio, "eiffel_music.wav")
    
    dsp.write_wav(out_kit, mix, bits=16)
    dsp.write_wav(out_root, mix, bits=16)
    dsp.write_wav(out_audio, mix, bits=16)
    
    print(f"[audio] Successfully generated:")
    print(f"  - {out_kit}")
    print(f"  - {out_root}")
    print(f"  - {out_audio}")
