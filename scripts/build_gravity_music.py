"""Generate exciting, wonder-filled scientific background music + synchronized SFX for 38 Minutes.
Style: Upbeat science explainer (C major / A minor, 120 BPM, driving acoustic guitar/harp pulse, warm bass, marimba arpeggio, ambient synth pads, and comedic sound effects).
Duck volume: ~0.20 master bed.
Synchronized SFX:
- Whooshes, vacuum pump hisses, hypersonic sonic booms, zero-G core dings, water splashes, and traffic honks.
"""

import os
import sys
import wave
import json
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.append(os.path.join(ROOT, "audio"))

import dsp
import instruments as I

SR = dsp.SR
TOTAL_DUR = 75.5
N = dsp.ns(TOTAL_DUR)

BPM = 120.0
BEAT = 60.0 / BPM  # 0.50 s
BAR = BEAT * 4.0   # 2.00 s

def m2f(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def main():
    print("Synthesizing scientific explainer background music track...")
    
    # 1. Warm pulsing bassline (Root notes following C - Am - F - G progression)
    bass_track = np.zeros(N)
    chord_roots = [48, 45, 41, 43] # C3, A2, F2, G2
    num_bars = int(np.ceil(TOTAL_DUR / BAR))
    
    for bar_idx in range(num_bars):
        root_midi = chord_roots[bar_idx % len(chord_roots)]
        bar_start_t = bar_idx * BAR
        
        # 8th note bass pulse
        for beat_step in range(8):
            t_note = bar_start_t + beat_step * (BEAT / 2.0)
            if t_note >= TOTAL_DUR:
                break
            freq = m2f(root_midi + (12 if beat_step % 2 == 1 else 0))
            dur = 0.22
            t = dsp.tt(dur)
            # Warm analog square/sine bass
            note_y = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.18) * 0.4
            note_y += np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t / 0.12) * 0.15
            note_y += np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t / 0.08) * 0.05
            
            s_idx = dsp.ns(t_note)
            e_idx = min(N, s_idx + len(note_y))
            bass_track[s_idx:e_idx] += note_y[:e_idx - s_idx]

    # 2. Bright rhythmic marimba / harp arpeggios
    marimba_track = np.zeros(N)
    arp_notes = [
        [60, 64, 67, 72, 67, 64, 67, 72], # C maj
        [57, 60, 64, 69, 64, 60, 64, 69], # A min
        [53, 57, 60, 65, 60, 57, 60, 65], # F maj
        [55, 59, 62, 67, 62, 59, 62, 67], # G maj
    ]
    for bar_idx in range(num_bars):
        chord_pat = arp_notes[bar_idx % len(arp_notes)]
        bar_start_t = bar_idx * BAR
        
        for step, midi_pitch in enumerate(chord_pat):
            t_note = bar_start_t + step * (BEAT / 2.0)
            if t_note >= TOTAL_DUR:
                break
            freq = m2f(midi_pitch)
            dur = 0.20
            t = dsp.tt(dur)
            # Marimba wood bar strike
            wood = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.08) * 0.28
            wood += np.sin(2 * np.pi * freq * 2.75 * t) * np.exp(-t / 0.04) * 0.08
            wood += np.sin(2 * np.pi * freq * 5.4 * t) * np.exp(-t / 0.02) * 0.04
            
            s_idx = dsp.ns(t_note)
            e_idx = min(N, s_idx + len(wood))
            marimba_track[s_idx:e_idx] += wood[:e_idx - s_idx]

    # 3. Soft ambient string / synth pad swelling in background
    pad_track = np.zeros(N)
    pad_chords = [
        [60, 64, 67], # C
        [57, 60, 64], # Am
        [53, 57, 60], # F
        [55, 59, 62], # G
    ]
    for bar_idx in range(num_bars):
        c_notes = pad_chords[bar_idx % len(pad_chords)]
        bar_start_t = bar_idx * BAR
        dur = BAR * 1.05
        t = dsp.tt(dur)
        # Hann window envelope for gentle swell
        env = 0.5 * (1.0 - np.cos(2 * np.pi * t / dur))
        chord_wave = np.zeros(len(t))
        for p in c_notes:
            f = m2f(p + 12)
            chord_wave += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 1.002 * t)) * 0.06
        chord_wave *= env
        
        s_idx = dsp.ns(bar_start_t)
        e_idx = min(N, s_idx + len(chord_wave))
        pad_track[s_idx:e_idx] += chord_wave[:e_idx - s_idx]

    # 4. Synchronized Sound Effects (SFX)
    sfx_track = np.zeros(N)
    
    # Load timeline lines
    tl_path = os.path.join(ROOT, "voice", "gravity", "words.json")
    if os.path.exists(tl_path):
        with open(tl_path, "r", encoding="utf-8") as f:
            tl_data = json.load(f)
        lines = tl_data.get("lines", [])
    else:
        lines = []

    def add_sfx(sfx_wave, time_s):
        s_idx = dsp.ns(time_s)
        e_idx = min(N, s_idx + len(sfx_wave))
        if s_idx < N:
            sfx_track[s_idx:e_idx] += sfx_wave[:e_idx - s_idx]

    # Whoosh sound
    def gen_whoosh(dur=0.6, pitch_down=False):
        t = dsp.tt(dur)
        noise = (np.random.rand(len(t)) - 0.5) * 2.0
        env = np.sin(np.pi * t / dur) ** 2
        f_center = np.linspace(1800, 400, len(t)) if pitch_down else np.linspace(400, 2200, len(t))
        mod = np.sin(2 * np.pi * f_center * t * 0.001)
        return noise * env * 0.35

    # Metallic bell / ding
    def gen_ding(freq=1760.0, dur=1.2):
        t = dsp.tt(dur)
        return (np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.25) * 0.3 +
                np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t / 0.12) * 0.1)

    # Ocean splash
    def gen_splash(dur=1.4):
        t = dsp.tt(dur)
        noise = (np.random.rand(len(t)) - 0.5) * 2.0
        env = np.exp(-t / 0.4) * (1.0 - np.exp(-t / 0.05))
        # low rumble + splash hiss
        rumble = np.sin(2 * np.pi * 90.0 * t) * np.exp(-t / 0.3) * 0.4
        return (noise * 0.3 + rumble) * env * 0.4

    # Car horn
    def gen_horn(dur=0.45):
        t = dsp.tt(dur)
        f1, f2 = 440.0, 554.37 # A4 + C#5 dual-tone horn
        env = (1.0 - np.exp(-t / 0.02)) * np.exp(-np.maximum(0, t - 0.35) / 0.05)
        return (np.sin(2 * np.pi * f1 * t) + np.sin(2 * np.pi * f2 * t)) * 0.22 * env

    for l in lines:
        idx = l["line"]
        t_start = l["start"]
        
        if idx == 1:
            add_sfx(gen_whoosh(0.7, pitch_down=False), t_start)
        elif idx == 6: # Now you jump in
            add_sfx(gen_whoosh(0.8, pitch_down=True), t_start + 0.2)
        elif idx == 10: # Mach 23
            add_sfx(gen_whoosh(0.5, pitch_down=False), t_start + 0.1)
        elif idx == 15: # Stop perfectly
            add_sfx(gen_ding(1760.0, 1.0), t_start + 1.2)
        elif idx == 18: # Grab the edge
            add_sfx(gen_ding(880.0, 0.4), t_start + 0.3)
        elif idx == 23: # Enjoy your swim (Pacific Ocean splash!)
            add_sfx(gen_splash(1.6), t_start + 0.1)
        elif idx == 29: # Same time every time
            add_sfx(gen_ding(2093.0, 0.8), t_start + 0.5)
        elif idx == 32: # Stuck in traffic (honk honk!)
            add_sfx(gen_horn(0.3), t_start + 0.6)
            add_sfx(gen_horn(0.4), t_start + 1.0)
        elif idx == 33: # Final cosmic resolution
            add_sfx(gen_ding(1318.5, 1.5), t_start + 0.8)

    # Combine music + sfx into stereo mix
    music_mix = bass_track * 0.5 + marimba_track * 0.45 + pad_track * 0.35
    # Duck music so VO is crystal clear (~0.20 volume)
    music_mix *= 0.22
    
    # SFX level
    sfx_mix = sfx_track * 0.35
    
    left_ch = music_mix + sfx_mix
    right_ch = music_mix + sfx_mix
    
    # Slight stereo width on marimba
    marimba_stereo_shift = int(0.002 * SR)
    left_ch[marimba_stereo_shift:] += (marimba_track[:-marimba_stereo_shift] * 0.05)
    right_ch[:-marimba_stereo_shift] += (marimba_track[marimba_stereo_shift:] * 0.05)
    
    # Clamp to [-1, 1]
    peak = max(np.abs(left_ch).max(), np.abs(right_ch).max())
    if peak > 0.95:
        left_ch /= (peak / 0.95)
        right_ch /= (peak / 0.95)
        
    audio_stereo = np.column_stack([
        (left_ch * 32767).astype(np.int16),
        (right_ch * 32767).astype(np.int16)
    ])
    
    out_dirs = [
        os.path.join(ROOT, "public", "gravity"),
        os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "gravity")
    ]
    for d in out_dirs:
        os.makedirs(d, exist_ok=True)
        m_path = os.path.join(d, "music.wav")
        with wave.open(m_path, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(audio_stereo.tobytes())
        print(f"Written music bed: {m_path} ({len(audio_stereo)/SR:.2f}s)")
        
    print("Music & SFX generation completed successfully!")

if __name__ == "__main__":
    main()
