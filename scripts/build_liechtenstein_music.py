"""Generate joyful, comedic Alpine military march background music + synchronized SFX for 09_liechtenstein.
Style: Bouncy Austrian/Alpine folk march (G Major, 112 BPM, oom-pah brass bass, accordion chops, flute/glockenspiel, snare cadence, and comedic foley).
Duck volume: ~0.20 master bed.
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

SR = dsp.SR
TOTAL_DUR = 68.0
N = dsp.ns(TOTAL_DUR)

BPM = 112.0
BEAT = 60.0 / BPM  # ~0.536s
BAR = BEAT * 4.0   # ~2.143s

def m2f(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def main():
    print("Synthesizing Alpine march background music track...")
    
    # 1. Bouncy Tuba / Oom-pah Brass Bass (G2, D2, C2, D2)
    bass_track = np.zeros(N)
    chord_roots = [43, 38, 48, 50]  # G2, D2, C3, D3
    num_bars = int(np.ceil(TOTAL_DUR / BAR))
    
    for bar_idx in range(num_bars):
        root = chord_roots[bar_idx % len(chord_roots)]
        bar_t = bar_idx * BAR
        
        # Oom-pah: Root on beat 1, Fifth on beat 3
        for b in [0, 2]:
            t_note = bar_t + b * BEAT
            if t_note >= TOTAL_DUR:
                break
            freq = m2f(root if b == 0 else root + 7)
            dur = 0.35
            t = dsp.tt(dur)
            # Rich brassy harmonic envelope
            tone = (np.sin(2 * np.pi * freq * t) * 0.7 +
                    np.sin(2 * np.pi * freq * 2 * t) * 0.4 +
                    np.sin(2 * np.pi * freq * 3 * t) * 0.2)
            env = np.exp(-t / 0.22) * (1.0 - np.exp(-t / 0.015))
            snd = tone * env * 0.45
            
            idx = int(t_note * SR)
            l = min(len(snd), N - idx)
            bass_track[idx:idx+l] += snd[:l]

    # 2. Accordion / Brass Off-beat Chops (Beats 2 and 4)
    chop_track = np.zeros(N)
    for bar_idx in range(num_bars):
        root = chord_roots[bar_idx % len(chord_roots)]
        bar_t = bar_idx * BAR
        for b in [1, 3]:
            t_note = bar_t + b * BEAT
            if t_note >= TOTAL_DUR:
                break
            dur = 0.22
            t = dsp.tt(dur)
            chord_notes = [root + 12, root + 16, root + 19] # major triad
            chord = np.zeros(len(t))
            for cn in chord_notes:
                f = m2f(cn)
                chord += np.sin(2 * np.pi * f * t) * 0.25 + np.sin(2 * np.pi * f * 2 * t) * 0.12
            env = np.exp(-t / 0.12) * (1.0 - np.exp(-t / 0.01))
            snd = chord * env * 0.35
            
            idx = int(t_note * SR)
            l = min(len(snd), N - idx)
            chop_track[idx:idx+l] += snd[:l]

    # 3. Playful Marching Snare Cadence & Marching Boots
    snare_track = np.zeros(N)
    num_beats = int(TOTAL_DUR / (BEAT / 2.0))
    for step in range(num_beats):
        t_hit = step * (BEAT / 2.0)
        if t_hit >= TOTAL_DUR:
            break
        dur = 0.08
        t = dsp.tt(dur)
        noise = np.random.randn(len(t)) * np.exp(-t / 0.035) * 0.18
        body = np.sin(2 * np.pi * 180.0 * np.exp(-t / 0.02) * t) * np.exp(-t / 0.03) * 0.22
        snd = (noise + body) * (0.8 if step % 2 == 0 else 0.45)
        
        idx = int(t_hit * SR)
        l = min(len(snd), N - idx)
        snare_track[idx:idx+l] += snd[:l]

    # 4. Cheerful Glockenspiel / Flute Arpeggios (Gentle alpine sparkle)
    glock_track = np.zeros(N)
    arpeggio = [67, 71, 74, 76, 74, 71] # G4 major arpeggio
    for bar_idx in range(num_bars):
        bar_t = bar_idx * BAR
        for a_idx, note in enumerate(arpeggio):
            t_note = bar_t + a_idx * (BEAT * 0.6)
            if t_note >= TOTAL_DUR:
                break
            f = m2f(note)
            dur = 0.6
            t = dsp.tt(dur)
            glock = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) * 0.25
            glock += np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t / 0.15) * 0.08
            
            idx = int(t_note * SR)
            l = min(len(glock), N - idx)
            glock_track[idx:idx+l] += glock[:l]

    # 5. Synchronized Comedic SFX & Ambience
    sfx_track = np.zeros(N)
    
    # Timeline cue positions from timeline.ts:
    # 0.0s: Hook March Cadence
    # 8.2s: Royal Mobilization Fanfare
    # 23.8s: Silent Valley Cricket Chirp (No Italians!)
    # 32.2s: Campfire Sizzle & Whistle
    # 35.1s: Beer Stein Clinks & Cheerful Laugh
    # 41.7s: Friendly Whistle ("Made a friend!")
    # 55.5s: Triumphant Parade Brass & Cheering Crowd
    # 60.7s: Calculator / Cash Register Ding ("-1.2% casualties")
    # 63.8s: Relaxation Deckchair Drink Slurp & Alpine Bird
    
    def add_sfx(t_start, snd):
        idx = int(t_start * SR)
        l = min(len(snd), N - idx)
        if l > 0 and idx >= 0:
            sfx_track[idx:idx+l] += snd[:l]

    # Royal Fanfare at 8.2s
    t_fan = dsp.tt(1.2)
    fanfare = (np.sin(2 * np.pi * 587.3 * t_fan) + np.sin(2 * np.pi * 739.9 * t_fan) * 0.7) * np.exp(-t_fan / 0.5) * 0.35
    add_sfx(8.2, fanfare)

    # Cricket Chirp at 24.5s (Awkward silence beat)
    t_cric = dsp.tt(0.4)
    chirp = np.sin(2 * np.pi * 4200.0 * t_cric) * np.sin(2 * np.pi * 35.0 * t_cric) * np.exp(-t_cric / 0.15) * 0.25
    add_sfx(24.8, chirp)
    add_sfx(25.4, chirp)

    # Beer Stein Clink "CLINK!" at 36.2s and 38.5s
    t_clink = dsp.tt(0.5)
    clink1 = (np.sin(2 * np.pi * 2800.0 * t_clink) * 0.6 + np.sin(2 * np.pi * 5400.0 * t_clink) * 0.4) * np.exp(-t_clink / 0.08) * 0.45
    add_sfx(36.2, clink1)
    add_sfx(38.5, clink1 * 0.8)

    # Friendly Whistle at 42.0s
    t_whist = dsp.tt(0.6)
    whist = np.sin(2 * np.pi * (1100.0 + 300.0 * t_whist) * t_whist) * np.exp(-t_whist / 0.4) * 0.28
    add_sfx(42.0, whist)

    # Triumphant Horn at 55.6s
    t_horn = dsp.tt(1.8)
    horn = (np.sin(2 * np.pi * 440.0 * t_horn) + np.sin(2 * np.pi * 554.3 * t_horn) * 0.8 + np.sin(2 * np.pi * 659.2 * t_horn) * 0.6) * np.exp(-t_horn / 0.8) * 0.4
    add_sfx(55.6, horn)

    # Cash Register / Ding at 61.2s ("-1.2%")
    t_ding = dsp.tt(0.8)
    ding = (np.sin(2 * np.pi * 2093.0 * t_ding) + np.sin(2 * np.pi * 4186.0 * t_ding) * 0.5) * np.exp(-t_ding / 0.25) * 0.35
    add_sfx(61.2, ding)

    # Master Mix & Voice Ducking (~0.20 volume)
    # Background music bed level
    music_mix = (bass_track * 0.25 + chop_track * 0.22 + snare_track * 0.18 + glock_track * 0.20) * 0.35
    total_mix = music_mix + sfx_track * 0.45

    # Gentle master limiter
    peak = np.max(np.abs(total_mix))
    if peak > 0.95:
        total_mix = (total_mix / peak) * 0.95

    # Convert to 16-bit PCM stereo
    total_mix_16 = np.int16(total_mix * 32767)
    stereo_data = np.column_stack((total_mix_16, total_mix_16))

    out_wav = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "liechtenstein", "music.wav")
    with wave.open(out_wav, "w") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(stereo_data.tobytes())

    print(f"Music track built successfully: {out_wav} ({TOTAL_DUR}s)")

if __name__ == "__main__":
    main()
