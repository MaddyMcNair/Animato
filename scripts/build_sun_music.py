"""Generate soundtrack and layered sound design for 'If The Sun Vanished' (06_sun, ~58.5s).
Features:
- Movement 1 (0-13s): Breezy tropical beach marimba, gentle waves, comedic poof & sunscreen squirt.
- Movement 2 (13-27s): Cosmic clockwork synth pulse, photon light-ray chime, ticking gravity clock.
- Movement 3 (27-31s): Tension riser, blackout sub-bass drop at 28.7s, cosmic slingshot snap at 29.6s.
- Movement 4 (31-41s): Deep space dark ambient drone, crystal starlight arpeggios, 30 km/s comet whoosh.
- Movement 5 (41-48s): Howling arctic wind, crystalline ice crackles, shivering percussion.
- Movement 6 (48-56s): Deep ocean bubbling foley, quirky warm microbial dance groove around thermal vents.
- Movement 7 (56-58.5s): Ticking pocket watch, philosophical mystery bell chord on the question mark.
- Vocal notch EQ (1.5 - 3.2 kHz) ensuring 100% vocal intelligibility ducked under narration.
"""

import os
import sys
import json
import numpy as np
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.append(os.path.join(ROOT, "audio"))

import dsp

SR = dsp.SR

WORDS_JSON_PATH = os.path.join(ROOT, "voice", "sun", "words.json")
with open(WORDS_JSON_PATH, "r", encoding="utf-8") as f:
    WDATA = json.load(f)

TOTAL_DUR = WDATA["duration"] + 0.4
N = dsp.ns(TOTAL_DUR)
S = WDATA["shot_starts"]

def m2f(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

# ----------------- SYNTHESIZERS & FOLEY HELPERS -----------------

def synth_marimba(freq, dur=0.6, vel=0.5):
    t = dsp.tt(dur)
    tau = 0.25 * (260.0 / max(100.0, freq)) ** 0.5
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.85
    y += np.sin(2 * np.pi * freq * 3.01 * t) * np.exp(-t / (tau * 0.3)) * 0.25 * vel
    y += np.sin(2 * np.pi * freq * 4.02 * t) * np.exp(-t / (tau * 0.15)) * 0.12 * vel
    click = np.sin(2 * np.pi * 1200.0 * t[:min(len(t), int(0.008 * SR))]) * np.exp(-np.linspace(0, 15, min(len(t), int(0.008 * SR)))) * 0.3 * vel
    y[:len(click)] += click
    return y * vel

def synth_crystal_bell(freq, dur=1.5, vel=0.4):
    t = dsp.tt(dur)
    tau = 0.8
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.6
    y += np.sin(2 * np.pi * freq * 2.756 * t) * np.exp(-t / (tau * 0.6)) * 0.3 * vel
    y += np.sin(2 * np.pi * freq * 5.404 * t) * np.exp(-t / (tau * 0.4)) * 0.15 * vel
    return y * vel

def synth_ocean_wave(dur=3.5, vel=0.3):
    t = dsp.tt(dur)
    noise = np.random.randn(len(t))
    sos = signal.butter(2, [180.0, 1200.0], 'bandpass', fs=SR, output='sos')
    filtered = signal.sosfilt(sos, noise)
    env = np.sin(np.pi * t / dur) ** 2
    return filtered * env * vel

def synth_wind_gust(dur=3.0, vel=0.35):
    t = dsp.tt(dur)
    noise = np.random.randn(len(t))
    sos = signal.butter(2, [80.0, 650.0], 'bandpass', fs=SR, output='sos')
    filtered = signal.sosfilt(sos, noise)
    env = np.sin(np.pi * t / dur) ** 1.8
    # Gentle pitch/amplitude modulation
    mod = 1.0 + 0.3 * np.sin(2 * np.pi * 3.5 * t)
    return filtered * env * mod * vel

def synth_ice_crack(dur=0.4, vel=0.4):
    t = dsp.tt(dur)
    noise = np.random.randn(len(t))
    sos = signal.butter(3, [2200.0, 7500.0], 'bandpass', fs=SR, output='sos')
    crack = signal.sosfilt(sos, noise)
    env = np.exp(-t / 0.04) * 0.9 + np.exp(-t / 0.15) * 0.1
    return crack * env * vel

def synth_blackout_thud(dur=1.2, vel=0.6):
    t = dsp.tt(dur)
    f_env = 90.0 * np.exp(-t / 0.12) + 32.0
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    sine = np.sin(phase) * np.exp(-t / 0.45)
    noise = np.random.randn(len(t)) * np.exp(-t / 0.02) * 0.25
    return (sine + noise) * vel

def synth_slingshot_snap(dur=1.4, vel=0.55):
    t = dsp.tt(dur)
    f_env = 350.0 * np.exp(-t / 0.025) + 45.0
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    sine = np.sin(phase) * np.exp(-t / 0.35)
    snap = np.sin(2 * np.pi * 1800.0 * t[:min(len(t), int(0.01 * SR))]) * 0.4
    sine[:len(snap)] += snap
    return sine * vel

def synth_space_whoosh(dur=2.2, vel=0.45):
    t = dsp.tt(dur)
    noise = np.random.randn(len(t))
    f_center = 200.0 + 900.0 * np.sin(np.pi * t / dur)
    # Time-varying filter approximation
    env = np.sin(np.pi * t / dur) ** 2
    sos = signal.butter(2, [150.0, 2400.0], 'bandpass', fs=SR, output='sos')
    return signal.sosfilt(sos, noise) * env * vel

def synth_bubble_pop(freq=600.0, dur=0.08, vel=0.3):
    t = dsp.tt(dur)
    f_env = freq * (1.0 + 1.2 * (t / dur))
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    return np.sin(phase) * np.exp(-t / 0.02) * vel

def synth_clock_tick(dur=0.04, vel=0.25):
    t = dsp.tt(dur)
    click = np.sin(2 * np.pi * 3200.0 * t) * np.exp(-t / 0.005)
    return click * vel

# ----------------- TRACK COMPOSITION -----------------

def build_sun_track():
    left = np.zeros(N, dtype=np.float32)
    right = np.zeros(N, dtype=np.float32)

    def add(snd, t_sec, pan=0.0):
        idx0 = int(round(t_sec * SR))
        idx1 = idx0 + len(snd)
        if idx0 >= N:
            return
        if idx1 > N:
            snd = snd[:N - idx0]
            idx1 = N
        p_l = np.clip(0.5 - 0.5 * pan, 0.0, 1.0)
        p_r = np.clip(0.5 + 0.5 * pan, 0.0, 1.0)
        left[idx0:idx1] += snd * p_l
        right[idx0:idx1] += snd * p_r

    # === 1. TROPICAL BEACH INTRO (0.0s - sunlight_speed) ===
    # Ocean wave sweeps
    add(synth_ocean_wave(dur=3.8, vel=0.22), 0.0, pan=-0.2)
    add(synth_ocean_wave(dur=3.6, vel=0.20), S['beach_imagine'], pan=0.3)
    add(synth_ocean_wave(dur=3.5, vel=0.18), S['sky_bright'], pan=-0.1)

    # Warm playful beach marimba pattern (C major / G major pentatonic)
    beach_notes = [60, 64, 67, 72, 69, 67, 64, 62, 60, 67, 69, 72, 76, 74, 72, 67]
    for i, m in enumerate(beach_notes):
        t_pos = 0.5 + i * 0.42
        if t_pos < S['sunlight_speed'] - 0.5:
            add(synth_marimba(m2f(m), dur=0.45, vel=0.32), t_pos, pan=(i % 3 - 1) * 0.25)

    # Foley: Poof / cork pop (Sun disappears in poof_gone)
    t_poof = S['poof_gone'] + 0.05
    poof = synth_bubble_pop(freq=450.0, dur=0.12, vel=0.5)
    poof_chime = synth_crystal_bell(m2f(84), dur=0.8, vel=0.3)
    add(poof, t_poof, pan=0.0)
    add(poof_chime, t_poof + 0.04, pan=0.1)

    # Foley: Sunscreen tube squirt & dab in sunscreen_guy
    t_sun = S['sunscreen_guy'] + 0.35
    add(synth_bubble_pop(freq=320.0, dur=0.09, vel=0.35), t_sun, pan=0.3)
    add(synth_bubble_pop(freq=420.0, dur=0.08, vel=0.30), t_sun + 0.13, pan=0.3)

    # === 2. COSMIC CLOCKWORK & GRAVITY (sunlight_speed - two_things) ===
    # Ticking clockwork pulses
    t_cosmic_start = S['sunlight_speed']
    t_cosmic_end = S['two_things']
    step_dur = 0.46
    n_steps = int((t_cosmic_end - t_cosmic_start) / step_dur)
    for step in range(n_steps):
        t_tick = t_cosmic_start + step * step_dur
        if t_tick < t_cosmic_end:
            add(synth_clock_tick(vel=0.18), t_tick, pan=((step % 2) * 2 - 1) * 0.3)

    # Cosmic arpeggios (E minor / mysterious celestial pulses)
    cosmic_notes = [64, 71, 74, 76, 79, 76, 74, 71, 62, 69, 74, 76, 79, 76, 74, 69]
    for step in range(n_steps):
        t_note = t_cosmic_start + 0.3 + step * 0.50
        if t_note < t_cosmic_end:
            m = cosmic_notes[step % len(cosmic_notes)]
            add(synth_crystal_bell(m2f(m), dur=0.7, vel=0.28), t_note, pan=np.sin(step * 0.6) * 0.4)

    # Shimmering photon speed chime at eight_mins_ago
    t_photon = S['eight_mins_ago'] + 0.1
    for p in range(4):
        add(synth_crystal_bell(m2f(84 + p * 3), dur=0.6, vel=0.22), t_photon + p * 0.12, pan=0.2)

    # === 3. CLIMAX & DUAL CATASTROPHE (two_things - light_cuts - earth_lets_go) ===
    # Tension riser
    riser_dur = max(0.8, S['light_cuts'] - S['two_things'])
    riser_t = dsp.tt(riser_dur)
    riser = np.sin(2 * np.pi * np.linspace(120.0, 480.0, len(riser_t)) * riser_t) * np.linspace(0.05, 0.4, len(riser_t))
    add(riser, S['two_things'], pan=0.0)

    # LIGHT CUTS OUT (Instant blackout thud)
    add(synth_blackout_thud(dur=1.4, vel=0.75), S['light_cuts'], pan=0.0)

    # AND THE EARTH LETS GO (Cosmic slingshot release snap)
    add(synth_slingshot_snap(dur=1.6, vel=0.70), S['earth_lets_go'], pan=0.0)

    # === 4. TOTAL DARKNESS & EARTH SHOOTING OFF ===
    # Low eerie void drone (sub-bass 43 Hz)
    void_dur = max(3.0, S['earth_shoots'] - S['total_darkness'] + 2.0)
    void_t = dsp.tt(void_dur)
    void_drone = np.sin(2 * np.pi * 43.65 * void_t) * 0.22
    add(void_drone, S['total_darkness'], pan=0.0)

    # Moon goes black (chime decays into silence)
    add(synth_crystal_bell(m2f(72), dur=1.8, vel=0.25), S['moon_black'] + 0.1, pan=0.2)

    # Starlight sparkling bells
    add(synth_crystal_bell(m2f(88), dur=1.2, vel=0.26), S['stars_left'] + 0.1, pan=-0.4)
    add(synth_crystal_bell(m2f(91), dur=1.2, vel=0.28), S['stars_left'] + 0.5, pan=0.4)

    # Earth shoots off in a straight line at 30 km/s!
    add(synth_space_whoosh(dur=3.4, vel=0.55), S['earth_shoots'] + 0.1, pan=0.1)

    # === 5. THE DEEP FREEZE ===
    # Arctic wind gusts
    add(synth_wind_gust(dur=3.5, vel=0.35), S['week_freezing'], pan=-0.2)
    add(synth_wind_gust(dur=3.8, vel=0.38), S['ponds_freeze'], pan=0.2)

    # Ice cracking foley (ponds freeze solid)
    add(synth_ice_crack(dur=0.35, vel=0.45), S['ponds_freeze'] + 0.1, pan=-0.25)
    add(synth_ice_crack(dur=0.40, vel=0.42), S['ponds_freeze'] + 0.8, pan=0.30)
    add(synth_ice_crack(dur=0.50, vel=0.48), S['year_seventy_three'], pan=0.0)

    # Chilly glockenspiel shivering notes (diminished / frosty harmony)
    frost_notes = [78, 81, 84, 87, 84, 81, 78]
    for i, m in enumerate(frost_notes):
        add(synth_crystal_bell(m2f(m), dur=0.5, vel=0.22), S['week_freezing'] + 0.5 + i * 0.65, pan=(i % 2 * 2 - 1) * 0.35)

    # === 6. THE OCEANS & DEEP-SEA HYDROTHERMAL VENTS ===
    # Deep water bubbly ambient texture
    t_bac_start = S['vent_bacteria']
    for b in range(16):
        t_b = S['ice_blanket'] + b * 0.42
        if t_b < S['be_honest']:
            f_b = 220.0 + (b * 37) % 300
            add(synth_bubble_pop(freq=f_b, dur=0.12, vel=0.25), t_b, pan=np.sin(b) * 0.35)

    # Quirky cheerful bacterial party melody! (F major / D minor playful groove)
    bacteria_notes = [65, 69, 72, 77, 72, 69, 65, 67, 69, 72, 74, 77, 74, 72, 69]
    for i, m in enumerate(bacteria_notes):
        t_bac = t_bac_start + i * 0.16
        if t_bac < S['be_honest']:
            add(synth_marimba(m2f(m), dur=0.28, vel=0.35), t_bac, pan=(i % 3 - 1) * 0.3)

    # === 7. CLOSING BEAT & COUNTDOWN ===
    # Pocket watch tick-tock-tick
    t_choice = S['eight_minutes_choice']
    add(synth_clock_tick(vel=0.30), t_choice + 0.2, pan=-0.1)
    add(synth_clock_tick(vel=0.28), t_choice + 0.5, pan=0.1)
    add(synth_clock_tick(vel=0.32), t_choice + 0.8, pan=-0.1)
    add(synth_clock_tick(vel=0.30), t_choice + 1.1, pan=0.1)

    # Final unresolved inquisitive chime chord on the question mark!
    t_final_chord = t_choice + 1.1
    add(synth_crystal_bell(m2f(60), dur=2.2, vel=0.35), t_final_chord, pan=-0.2)
    add(synth_crystal_bell(m2f(67), dur=2.2, vel=0.35), t_final_chord, pan=0.0)
    add(synth_crystal_bell(m2f(74), dur=2.2, vel=0.35), t_final_chord, pan=0.2)

    mix = np.stack([left, right], axis=0)

    # Vocal Notch EQ: Carve out 1.5 kHz - 3.2 kHz pocket for crystal voice intelligibility
    sos_notch = signal.iirnotch(2300.0, 1.5, SR)
    notched_l = signal.lfilter(sos_notch[0], sos_notch[1], mix[0])
    notched_r = signal.lfilter(sos_notch[0], sos_notch[1], mix[1])
    mix[0] = mix[0] * 0.45 + notched_l * 0.55
    mix[1] = mix[1] * 0.45 + notched_r * 0.55

    # Gentle lowpass smoothing at 8 kHz
    sos_lp = signal.butter(2, 8000.0, 'lowpass', fs=SR, output='sos')
    mix[0] = signal.sosfilt(sos_lp, mix[0])
    mix[1] = signal.sosfilt(sos_lp, mix[1])

    # Fades
    fade_in_len = int(0.5 * SR)
    fade_out_len = int(1.5 * SR)
    mix[:, :fade_in_len] *= np.linspace(0.0, 1.0, fade_in_len)
    mix[:, -fade_out_len:] *= np.linspace(1.0, 0.0, fade_out_len)

    # Ducking Level: peak ~ 0.20 to guarantee voiceover dominates
    cur_peak = np.max(np.abs(mix))
    if cur_peak > 0:
        target_peak = 0.20
        mix = mix * (target_peak / cur_peak)

    return mix

if __name__ == "__main__":
    print("[audio] Generating 'If The Sun Vanished' layered soundtrack & foley bed...")
    mix = build_sun_track()

    kit_public = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "sun")
    root_public = os.path.join(ROOT, "public", "sun")
    root_audio = os.path.join(ROOT, "public", "audio")

    for d in [kit_public, root_public, root_audio]:
        os.makedirs(d, exist_ok=True)

    out_kit = os.path.join(kit_public, "music.wav")
    out_root = os.path.join(root_public, "music.wav")
    out_audio = os.path.join(root_audio, "sun_music.wav")

    dsp.write_wav(out_kit, mix, bits=16)
    dsp.write_wav(out_root, mix, bits=16)
    dsp.write_wav(out_audio, mix, bits=16)

    print(f"[audio] Generated successfully:")
    print(f"  - {out_kit}")
    print(f"  - {out_root}")
    print(f"  - {out_audio}")
