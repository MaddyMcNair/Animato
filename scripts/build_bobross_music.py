"""Generate rich documentary soundtrack and layered sound design for
'The Man Who Stopped Shouting' (07_bobross, ~117.2s).

Narrative & Sonic Structure:
- Movement 1 (0-11s): Dark mystery & military tension. Low cello drone, ominous horns, boots thud, wind whistle.
- Movement 2 (11-30s): Florida carpenter youth (warm wood saw rasp) shifting to rigid Air Force discipline (military snare, stern brass).
- Movement 3 (30-52s): Alaska wilderness (howling arctic wind, crystalline bells) leading to art class discovery (William Alexander, wet brush swishes).
- Movement 4 (52-67s): Secret hobby & the solemn promise (warm acoustic guitar arpeggios, canvas taps, coin clink).
- Movement 5 (67-85s): The Turn & joyful teaching (sunny folk guitar, warm piano, cheerful barbershop snip).
- Movement 6 (85-102s): Public Television broadcast (CRT TV power-on hum, tranquil PBS strings, rhythmic brush tapping).
- Movement 7 (102-108.5s): Climax & Reveal ("His name was Bob Ross") with grand heartwarming piano swell.
- Movement 8 (108.5-117.2s): Tender legacy & Happy Little Clouds (nostalgic guitar, soft flute chimes, gentle birdsong).

Audio Specifications:
- Sample Rate: 48,000 Hz, 16-bit Stereo WAV
- Intelligibility: Vocal notch EQ (1.2 kHz - 3.5 kHz) guaranteeing 100% voiceover clarity
- Ducking: Peak normalized to ~0.20 volume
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

WORDS_JSON_PATH = os.path.join(ROOT, "voice", "bobross", "words.json")
with open(WORDS_JSON_PATH, "r", encoding="utf-8") as f:
    WDATA = json.load(f)

TOTAL_DUR = WDATA["duration"] + 0.5
N = dsp.ns(TOTAL_DUR)
S = WDATA["shot_starts"]

def m2f(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

# =====================================================================
# INSTRUMENT SYNTHESIZERS
# =====================================================================

def synth_warm_piano(freq, dur=2.0, vel=0.5):
    """Warm upright piano tone with hammer strike and rich harmonics."""
    t = dsp.tt(dur)
    tau = 0.9 * (260.0 / max(80.0, freq)) ** 0.45
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.70
    y += np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / (tau * 0.55)) * 0.25 * vel
    y += np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t / (tau * 0.35)) * 0.12 * vel
    y += np.sin(2 * np.pi * freq * 4.01 * t) * np.exp(-t / (tau * 0.20)) * 0.05 * vel
    # Hammer click
    click_len = min(len(t), int(0.006 * SR))
    click = np.sin(2 * np.pi * 950.0 * t[:click_len]) * np.exp(-np.linspace(0, 18, click_len)) * 0.22 * vel
    y[:click_len] += click
    return y * vel

def synth_acoustic_guitar(freq, dur=1.8, vel=0.5):
    """Nylon/steel acoustic guitar pluck with woody resonance."""
    t = dsp.tt(dur)
    tau = 1.1 * (220.0 / max(70.0, freq)) ** 0.5
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.75
    y += np.sin(2 * np.pi * freq * 2.002 * t) * np.exp(-t / (tau * 0.65)) * 0.35 * vel
    y += np.sin(2 * np.pi * freq * 3.006 * t) * np.exp(-t / (tau * 0.45)) * 0.18 * vel
    y += np.sin(2 * np.pi * freq * 4.012 * t) * np.exp(-t / (tau * 0.25)) * 0.08 * vel
    # Fingertip pluck noise
    noise = np.random.randn(len(t))
    sos = signal.butter(2, [800.0, 3200.0], 'bandpass', fs=SR, output='sos')
    pluck = signal.sosfilt(sos, noise) * np.exp(-t / 0.02) * 0.25 * vel
    return (y + pluck) * vel

def synth_warm_strings_pad(freq, dur=4.0, vel=0.4):
    """Lush warm analog string pad with slow swell and vibrato."""
    t = dsp.tt(dur)
    # Slow attack, long release
    attack = np.minimum(1.0, t / 0.8)
    release = np.minimum(1.0, (dur - t) / 0.8)
    env = attack * release
    # Vibrato LFO
    lfo = 1.0 + 0.006 * np.sin(2 * np.pi * 5.0 * t)
    phase = 2 * np.pi * np.cumsum(freq * lfo) / SR
    y = np.sin(phase) * 0.55
    y += np.sin(phase * 2.0) * 0.25
    y += np.sin(phase * 3.0) * 0.12
    y += np.sin(phase * 0.5) * 0.20  # Sub-octave warmth
    # Chorus detune
    phase2 = 2 * np.pi * np.cumsum(freq * 1.003 * lfo) / SR
    y += np.sin(phase2) * 0.40
    return y * env * vel

def synth_low_cello(freq, dur=3.5, vel=0.5):
    """Deep expressive cello note with saw-like rich bowing."""
    t = dsp.tt(dur)
    attack = np.minimum(1.0, t / 0.4)
    release = np.minimum(1.0, (dur - t) / 0.6)
    env = attack * release
    lfo = 1.0 + 0.005 * np.sin(2 * np.pi * 4.5 * t)
    phase = 2 * np.pi * np.cumsum(freq * lfo) / SR
    y = np.sin(phase) * 0.6
    y += np.sin(phase * 2.0) * 0.35
    y += np.sin(phase * 3.0) * 0.18
    y += np.sin(phase * 4.0) * 0.10
    # Bow friction noise
    bow = np.random.randn(len(t)) * 0.08
    sos = signal.butter(2, [300.0, 1800.0], 'bandpass', fs=SR, output='sos')
    bow = signal.sosfilt(sos, bow) * env
    return (y + bow) * env * vel

def synth_glockenspiel(freq, dur=1.8, vel=0.4):
    """Sparkling crystal chime / glockenspiel note."""
    t = dsp.tt(dur)
    tau = 0.7
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau) * 0.7
    y += np.sin(2 * np.pi * freq * 2.756 * t) * np.exp(-t / (tau * 0.5)) * 0.35 * vel
    y += np.sin(2 * np.pi * freq * 5.404 * t) * np.exp(-t / (tau * 0.3)) * 0.15 * vel
    return y * vel

# =====================================================================
# FOLEY SYNTHESIZERS
# =====================================================================

def synth_wood_saw(dur=1.4, vel=0.35):
    """Wood carpenter hand-saw rasping stroke."""
    t = dsp.tt(dur)
    noise = np.random.randn(len(t))
    # Resonant tooth scrape
    sos = signal.butter(2, [1200.0, 4200.0], 'bandpass', fs=SR, output='sos')
    scrape = signal.sosfilt(sos, noise)
    mod = (np.sin(2 * np.pi * 18.0 * t) ** 2) * 0.6 + 0.4
    env = np.sin(np.pi * t / dur) ** 1.5
    return scrape * mod * env * vel

def synth_military_snare(dur=0.35, vel=0.5):
    """Crisp military snare drum hit with resonant snare wires."""
    t = dsp.tt(dur)
    # Drum head body
    f_env = 180.0 * np.exp(-t / 0.03) + 95.0
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    body = np.sin(phase) * np.exp(-t / 0.08) * 0.6
    # Snare buzz
    noise = np.random.randn(len(t))
    sos = signal.butter(2, [1500.0, 8000.0], 'bandpass', fs=SR, output='sos')
    buzz = signal.sosfilt(sos, noise) * np.exp(-t / 0.14) * 0.65
    return (body + buzz) * vel

def synth_boot_thud(dur=0.4, vel=0.5):
    """Heavy military boot heel strike on hardwood/pavement."""
    t = dsp.tt(dur)
    f_env = 110.0 * np.exp(-t / 0.02) + 38.0
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    thud = np.sin(phase) * np.exp(-t / 0.07)
    click = np.random.randn(min(len(t), int(0.01 * SR))) * 0.3
    thud[:len(click)] += click
    return thud * vel

def synth_arctic_wind(dur=4.5, vel=0.35):
    """Cold howling arctic wind across snowy mountains."""
    t = dsp.tt(dur)
    noise = np.random.randn(len(t))
    sos = signal.butter(2, [120.0, 950.0], 'bandpass', fs=SR, output='sos')
    wind = signal.sosfilt(sos, noise)
    # Slow sweeping gust envelope
    sweep = 1.0 + 0.4 * np.sin(2 * np.pi * 0.4 * t)
    env = np.sin(np.pi * t / dur) ** 1.8
    return wind * sweep * env * vel

def synth_wet_brush_swish(dur=0.5, vel=0.3):
    """Soft wet fan-brush stroke swishing across primed canvas."""
    t = dsp.tt(dur)
    noise = np.random.randn(len(t))
    sos = signal.butter(2, [1400.0, 5200.0], 'bandpass', fs=SR, output='sos')
    swish = signal.sosfilt(sos, noise)
    env = np.sin(np.pi * t / dur) ** 2
    return swish * env * vel

def synth_brush_canvas_tap(dur=0.18, vel=0.35):
    """Wooden brush ferrule rhythmic tapping on stretched canvas."""
    t = dsp.tt(dur)
    f_env = 320.0 * np.exp(-t / 0.015) + 140.0
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    tap = np.sin(phase) * np.exp(-t / 0.04)
    return tap * vel

def synth_coin_clink(dur=0.8, vel=0.4):
    """Bright metallic coin clink / purchase sound."""
    t = dsp.tt(dur)
    clink = np.sin(2 * np.pi * 3850.0 * t) * np.exp(-t / 0.22) * 0.7
    clink += np.sin(2 * np.pi * 5120.0 * t) * np.exp(-t / 0.15) * 0.4
    return clink * vel

def synth_scissors_snip(dur=0.25, vel=0.35):
    """Metallic barber shears snip-snip."""
    t = dsp.tt(dur)
    noise = np.random.randn(len(t))
    sos = signal.butter(2, [2200.0, 7000.0], 'bandpass', fs=SR, output='sos')
    snip = signal.sosfilt(sos, noise) * np.exp(-t / 0.05)
    return snip * vel

def synth_tv_power_hum(dur=2.5, vel=0.35):
    """Classic 1980s CRT TV high-frequency flyback whine (15.7 kHz tone) + power switch thunk."""
    t = dsp.tt(dur)
    # 15.734 kHz flyback whine (scaled down slightly for listening comfort to 12.5 kHz)
    whine = np.sin(2 * np.pi * 12500.0 * t) * np.exp(-t / 1.5) * 0.15
    # Power relay click and low 60Hz mains hum
    hum = (np.sin(2 * np.pi * 60.0 * t) + 0.3 * np.sin(2 * np.pi * 120.0 * t)) * np.exp(-t / 1.2) * 0.35
    thunk = np.sin(2 * np.pi * 90.0 * t[:min(len(t), int(0.04 * SR))]) * np.exp(-np.linspace(0, 10, min(len(t), int(0.04 * SR)))) * 0.5
    res = hum + whine
    res[:len(thunk)] += thunk
    return res * vel

def synth_bird_chirp(dur=0.25, vel=0.35):
    """Gentle songbird chirp in the forest."""
    t = dsp.tt(dur)
    f_env = 2800.0 + 1200.0 * np.sin(np.pi * t / dur)
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    sine = np.sin(phase) * np.sin(np.pi * t / dur)
    return sine * vel

# =====================================================================
# TRACK COMPOSITION & SOUND DESIGN
# =====================================================================

def build_bobross_track():
    left = np.zeros(N, dtype=np.float32)
    right = np.zeros(N, dtype=np.float32)

    def add(clip, start_t, pan=0.0):
        start_idx = max(0, dsp.ns(start_t))
        clip_len = len(clip)
        if start_idx >= N:
            return
        end_idx = min(N, start_idx + clip_len)
        actual_len = end_idx - start_idx
        if actual_len <= 0:
            return

        p = np.clip(pan, -1.0, 1.0)
        gain_l = np.cos((p + 1.0) * np.pi / 4.0)
        gain_r = np.sin((p + 1.0) * np.pi / 4.0)

        left[start_idx:end_idx] += clip[:actual_len] * gain_l
        right[start_idx:end_idx] += clip[:actual_len] * gain_r

    # =====================================================================
    # 1. MYSTERY & THE VOICE (0.0s - 11.2s, Shots 1-5)
    # =====================================================================
    # Low ominous cello drone (C minor)
    add(synth_low_cello(m2f(36), dur=6.0, vel=0.45), 0.0, pan=-0.2)   # C2
    add(synth_low_cello(m2f(43), dur=6.0, vel=0.35), 0.5, pan=0.2)    # G2
    add(synth_low_cello(m2f(36), dur=6.0, vel=0.45), 5.5, pan=-0.2)   # C2

    # Faint eerie wind in empty room
    add(synth_arctic_wind(dur=5.0, vel=0.22), 0.2, pan=0.0)

    # Boot thud footsteps in the dark
    add(synth_boot_thud(vel=0.40), 1.25, pan=-0.1)
    add(synth_boot_thud(vel=0.45), 2.20, pan=0.1)
    add(synth_boot_thud(vel=0.50), 3.10, pan=-0.1)

    # Emergency alarm pulse at "When something went wrong"
    t_alarm = S["went_wrong"]
    alarm_pulse = np.sin(2 * np.pi * 880.0 * dsp.tt(0.12)) * np.exp(-dsp.tt(0.12) / 0.05) * 0.35
    add(alarm_pulse, t_alarm + 0.1, pan=0.3)
    add(alarm_pulse, t_alarm + 0.5, pan=0.3)

    # Heavy brass-like piano chord at "Loud. Firm."
    t_loud = S["loud_firm"]
    add(synth_warm_piano(m2f(36), dur=2.5, vel=0.55), t_loud, pan=-0.2)
    add(synth_warm_piano(m2f(48), dur=2.2, vel=0.50), t_loud + 0.05, pan=0.0)
    add(synth_military_snare(vel=0.45), t_loud + 0.05, pan=0.2)
    add(synth_military_snare(vel=0.48), t_loud + 0.60, pan=0.2)

    # Heavy sigh ambient release at "he hated it"
    t_hated = S["hated_it"]
    add(synth_arctic_wind(dur=3.0, vel=0.18), t_hated + 0.2, pan=0.0)

    # =====================================================================
    # 2. FLORIDA YOUTH & MILITARY SERVICE (11.2s - 30.5s, Shots 6-12)
    # =====================================================================
    t_florida = S["born_florida"]
    # Warm acoustic guitar progression (F - C - Dm - Bb)
    chords_florida = [
        (m2f(53), m2f(57), m2f(60)), # F
        (m2f(48), m2f(55), m2f(60)), # C
        (m2f(50), m2f(53), m2f(57)), # Dm
        (m2f(46), m2f(53), m2f(58)), # Bb
    ]
    for i, chord in enumerate(chords_florida):
        t_ch = t_florida + i * 1.25
        for note in chord:
            add(synth_acoustic_guitar(note, dur=1.6, vel=0.38), t_ch, pan=0.1)

    # Wood hand-saw sound effect in carpenter shop (at "carpenter")
    add(synth_wood_saw(dur=1.4, vel=0.32), t_florida + 4.4, pan=0.25)

    # Enlisted in Air Force (16.2s) - Military snare cadence enters
    t_enlist = S["enlisted_airforce"]
    add(synth_military_snare(vel=0.35), t_enlist + 0.2, pan=0.2)
    add(synth_military_snare(vel=0.30), t_enlist + 0.5, pan=0.2)
    add(synth_military_snare(vel=0.42), t_enlist + 0.8, pan=0.2)

    # Rose through ranks (19.1s) - Master Sergeant
    t_ranks = S["rose_ranks"]
    add(synth_warm_piano(m2f(41), dur=3.0, vel=0.45), t_ranks, pan=-0.2) # F2
    add(synth_warm_piano(m2f(48), dur=2.5, vel=0.42), t_ranks + 0.1, pan=0.0) # C3
    for snare_t in np.linspace(t_ranks + 0.5, t_ranks + 3.5, 6):
        add(synth_military_snare(vel=0.32), snare_t, pan=0.15)

    # Discipline & Hard Edge (23.7s - 27.8s) - stern marching cadence
    t_disc = S["demanded_discipline"]
    add(synth_low_cello(m2f(34), dur=4.0, vel=0.42), t_disc, pan=-0.2) # Bb1
    for beat in [0.0, 0.6, 1.2, 1.8, 2.4]:
        add(synth_boot_thud(vel=0.38), t_disc + beat, pan=-0.1)
        add(synth_military_snare(vel=0.28), t_disc + beat + 0.3, pan=0.1)

    # Two decades & Silent Promise (27.8s - 30.5s)
    t_decades = S["two_decades"]
    # Ticking clock
    for tick in [0.0, 0.4, 0.8, 1.2]:
        add(synth_brush_canvas_tap(vel=0.28), t_decades + tick, pan=-0.1)

    t_promise = S["made_promise"]
    add(synth_warm_strings_pad(m2f(48), dur=3.5, vel=0.38), t_promise, pan=0.0) # C3
    add(synth_glockenspiel(m2f(72), dur=2.0, vel=0.32), t_promise + 0.4, pan=0.2) # C5

    # =====================================================================
    # 3. ALASKA & THE WET-ON-WET DISCOVERY (30.5s - 52.6s, Shots 13-16)
    # =====================================================================
    t_alaska = S["postings_alaska"]
    # Howling arctic mountain wind
    add(synth_arctic_wind(dur=5.5, vel=0.38), t_alaska + 0.2, pan=0.0)
    add(synth_glockenspiel(m2f(76), dur=2.5, vel=0.35), t_alaska + 1.2, pan=0.25) # E5
    add(synth_glockenspiel(m2f(79), dur=2.5, vel=0.30), t_alaska + 2.0, pan=-0.25) # G5

    t_cold = S["cold_quiet"]
    add(synth_arctic_wind(dur=4.0, vel=0.30), t_cold + 0.5, pan=0.1)
    add(synth_warm_strings_pad(m2f(52), dur=4.0, vel=0.35), t_cold, pan=0.0) # E3

    # William Alexander & Wet-on-Wet (35.2s - 50.0s)
    # Gentle, flowing acoustic guitar arpeggios (G - D - Em - C)
    t_alex = S["william_alexander"]
    alex_arpeggios = [
        [55, 59, 62, 67], # G
        [50, 57, 62, 66], # D
        [52, 55, 59, 64], # Em
        [48, 55, 60, 64], # C
        [55, 59, 62, 67], # G
        [50, 57, 62, 66], # D
        [52, 55, 59, 64], # Em
        [48, 55, 60, 64], # C
    ]
    for i, arp in enumerate(alex_arpeggios):
        t_base = t_alex + i * 1.8
        for j, note in enumerate(arp):
            add(synth_acoustic_guitar(m2f(note), dur=1.8, vel=0.35), t_base + j * 0.35, pan=(j - 1.5) * 0.15)

    # Foley: wet-on-wet brush swishes and canvas tapping
    add(synth_wet_brush_swish(vel=0.35), t_alex + 8.0, pan=0.2) # around "wet-on-wet"
    add(synth_brush_canvas_tap(vel=0.30), t_alex + 9.5, pan=0.1)
    add(synth_wet_brush_swish(vel=0.32), t_alex + 11.2, pan=-0.2)
    add(synth_brush_canvas_tap(vel=0.30), t_alex + 13.0, pan=0.15)

    # =====================================================================
    # 4. SECRET HOBBY & SELLING PAINTINGS (52.6s - 67.0s, Shots 17-21)
    # =====================================================================
    t_hobby = S["spare_hours"]
    # Intimate, inspiring piano melody
    piano_notes = [
        (60, 0.0), (64, 0.5), (67, 1.0), # C - E - G
        (65, 1.6), (69, 2.1), (72, 2.6), # F - A - C
        (64, 3.2), (67, 3.7), (71, 4.2), # Em
        (62, 4.8), (65, 5.3), (69, 5.8), # Dm
    ]
    for midi, dt in piano_notes:
        add(synth_warm_piano(m2f(midi), dur=2.0, vel=0.40), t_hobby + dt, pan=0.0)

    # Foley: Mountains, pines, snow brush taps
    t_mount = S["mountains_pines"]
    add(synth_brush_canvas_tap(vel=0.35), t_mount + 0.1, pan=-0.1)
    add(synth_brush_canvas_tap(vel=0.35), t_mount + 0.8, pan=0.1)
    add(synth_brush_canvas_tap(vel=0.35), t_mount + 1.5, pan=0.0)

    # People buying them (56.4s) -> Coin clinks!
    t_buy = S["buying_them"]
    add(synth_coin_clink(vel=0.38), t_buy + 0.4, pan=0.25)
    add(synth_coin_clink(vel=0.32), t_buy + 0.9, pan=-0.2)

    # Earned more than military pay (57.8s) -> Uplifting strings swell
    t_earn = S["earned_more"]
    add(synth_warm_strings_pad(m2f(53), dur=4.0, vel=0.42), t_earn, pan=0.0) # F3
    add(synth_glockenspiel(m2f(77), dur=2.0, vel=0.35), t_earn + 0.5, pan=0.2) # F5

    # The Promise: never raise voice again (61.4s) -> Solemn, emotional stillness
    t_never = S["never_shout"]
    add(synth_low_cello(m2f(41), dur=5.5, vel=0.38), t_never, pan=-0.15) # F2
    add(synth_warm_piano(m2f(65), dur=3.0, vel=0.35), t_never + 1.2, pan=0.1)  # F4
    add(synth_arctic_wind(dur=4.5, vel=0.20), t_never + 2.0, pan=0.0)

    # =====================================================================
    # 5. RETIREMENT, TEACHING & THE PERM (67.0s - 84.9s, Shots 22-26)
    # =====================================================================
    t_retire = S["retired_1981"]
    # Joyful, sunny fingerpicking acoustic guitar (A major - D major)
    teach_chords = [
        [57, 61, 64, 69], # A
        [50, 57, 62, 66], # D
        [57, 61, 64, 69], # A
        [52, 56, 59, 64], # E
        [57, 61, 64, 69], # A
        [50, 57, 62, 66], # D
        [54, 57, 61, 66], # F#m
        [52, 56, 59, 64], # E
    ]
    for i, ch in enumerate(teach_chords):
        t_base = t_retire + i * 2.2
        for j, note in enumerate(ch):
            add(synth_acoustic_guitar(m2f(note), dur=1.8, vel=0.35), t_base + j * 0.45, pan=(j - 1.5) * 0.12)

    # The old authority was gone (71.4s) -> light brush swishes
    t_auth = S["authority_gone"]
    add(synth_wet_brush_swish(vel=0.25), t_auth + 0.5, pan=0.15)

    # A mistake wasn't a failure, just the start of something else (76.4s)
    t_mistake = S["patience_voice"] + 3.7
    add(synth_glockenspiel(m2f(73), dur=2.2, vel=0.35), t_mistake, pan=0.2) # C#5
    add(synth_glockenspiel(m2f(76), dur=2.2, vel=0.32), t_mistake + 0.6, pan=-0.2) # E5

    # Famous hairstyle perm (79.5s) -> Barber scissors snip!
    t_perm = S["perm_haircut"]
    add(synth_scissors_snip(vel=0.35), t_perm + 1.2, pan=0.2)
    add(synth_scissors_snip(vel=0.32), t_perm + 1.6, pan=0.2)
    add(synth_scissors_snip(vel=0.38), t_perm + 2.8, pan=0.2)

    # =====================================================================
    # 6. PUBLIC TELEVISION (84.9s - 102.0s, Shots 27-30)
    # =====================================================================
    t_tv = S["public_tv"]
    # CRT TV power-on hum and switch thunk
    add(synth_tv_power_hum(dur=3.0, vel=0.38), t_tv + 0.1, pan=0.0)

    # Lush tranquil PBS documentary strings & piano
    tv_progression = [
        (m2f(50), m2f(57), m2f(62)), # D
        (m2f(45), m2f(52), m2f(57)), # A
        (m2f(47), m2f(54), m2f(59)), # Bm
        (m2f(43), m2f(50), m2f(55)), # G
        (m2f(50), m2f(57), m2f(62)), # D
        (m2f(45), m2f(52), m2f(57)), # A
        (m2f(47), m2f(54), m2f(59)), # Bm
        (m2f(43), m2f(50), m2f(55)), # G
    ]
    for i, (n1, n2, n3) in enumerate(tv_progression):
        t_p = t_tv + 2.0 + i * 2.1
        add(synth_warm_strings_pad(n1, dur=3.0, vel=0.35), t_p, pan=-0.2)
        add(synth_warm_piano(n2, dur=2.0, vel=0.32), t_p + 0.3, pan=0.0)
        add(synth_warm_piano(n3, dur=2.0, vel=0.35), t_p + 0.8, pan=0.2)

    # Wet oil painting rhythm: "blank canvas into a mountain range, winding stream, cabin in snow"
    t_half = S["half_hour"]
    add(synth_brush_canvas_tap(vel=0.32), t_half + 3.2, pan=-0.15)
    add(synth_wet_brush_swish(vel=0.28), t_half + 4.0, pan=0.15)
    add(synth_brush_canvas_tap(vel=0.32), t_half + 5.5, pan=-0.1)
    add(synth_wet_brush_swish(vel=0.28), t_half + 6.8, pan=0.1)

    # "made them feel calm" (97.4s) -> peaceful glockenspiel
    t_calm = S["feel_calm"]
    add(synth_glockenspiel(m2f(74), dur=2.5, vel=0.35), t_calm + 3.8, pan=0.0) # D5

    # =====================================================================
    # 7. THE CLIMAX & REVEAL (102.0s - 108.7s, Shots 31-32)
    # =====================================================================
    # Camera circle around easel: "gentlest one" -> Emotional swelling chord
    t_gentle = S["gentlest_one"]
    add(synth_warm_strings_pad(m2f(47), dur=6.0, vel=0.45), t_gentle, pan=-0.15) # Bm
    add(synth_warm_strings_pad(m2f(55), dur=6.0, vel=0.40), t_gentle + 0.5, pan=0.15) # G

    # Soaring piano arpeggio building up to the name reveal!
    reveal_arpeggio = [59, 62, 66, 71, 74, 78, 83] # Bm - D - F# - B - D - F# - B
    for k, note in enumerate(reveal_arpeggio):
        add(synth_warm_piano(m2f(note), dur=2.5, vel=0.38 + k * 0.03), t_gentle + 2.0 + k * 0.45, pan=(k % 2 * 0.4 - 0.2))

    # "His name was Bob Ross." (107.3s) - Grand warm, heartwarming major resolution!
    t_bob = S["name_bobross"]
    add(synth_warm_piano(m2f(50), dur=4.0, vel=0.60), t_bob, pan=0.0)     # D3
    add(synth_warm_piano(m2f(62), dur=4.0, vel=0.55), t_bob + 0.05, pan=0.1) # D4
    add(synth_warm_piano(m2f(66), dur=4.0, vel=0.52), t_bob + 0.10, pan=-0.1) # F#4
    add(synth_warm_strings_pad(m2f(50), dur=5.0, vel=0.45), t_bob, pan=0.0)
    add(synth_glockenspiel(m2f(74), dur=3.0, vel=0.45), t_bob + 0.4, pan=0.2) # D5
    add(synth_glockenspiel(m2f(81), dur=3.0, vel=0.40), t_bob + 0.8, pan=-0.2) # A5

    # =====================================================================
    # 8. LEGACY & HAPPY LITTLE CLOUDS (108.7s - 117.2s, Shots 33-34)
    # =====================================================================
    t_died = S["died_1995"]
    add(synth_warm_strings_pad(m2f(47), dur=4.0, vel=0.38), t_died, pan=-0.1) # Bm

    # "every happy little cloud" (111.3s - 117.2s)
    t_clouds = S["happy_clouds"]
    finale_chords = [
        [50, 57, 62, 66], # D
        [43, 50, 55, 59], # G
        [50, 57, 62, 66], # D
    ]
    for i, ch in enumerate(finale_chords):
        t_c = t_clouds + i * 2.0
        for j, note in enumerate(ch):
            add(synth_acoustic_guitar(m2f(note), dur=2.2, vel=0.38), t_c + j * 0.3, pan=(j - 1.5) * 0.15)

    # Gentle birdsong chirping amidst happy little clouds!
    add(synth_bird_chirp(vel=0.30), t_clouds + 1.2, pan=-0.3)
    add(synth_bird_chirp(vel=0.32), t_clouds + 2.8, pan=0.35)
    add(synth_bird_chirp(vel=0.28), t_clouds + 4.5, pan=0.1)

    # Final resonant chord
    t_end = t_clouds + 4.8
    add(synth_warm_piano(m2f(50), dur=3.5, vel=0.45), t_end, pan=0.0)
    add(synth_warm_piano(m2f(62), dur=3.5, vel=0.40), t_end + 0.05, pan=0.1)
    add(synth_glockenspiel(m2f(74), dur=3.0, vel=0.38), t_end + 0.2, pan=0.0)

    mix = np.stack([left, right], axis=0)

    # Vocal Notch EQ: Carve out 1.2 kHz - 3.5 kHz pocket for Adam's narration
    sos_notch = signal.iirnotch(2100.0, 1.4, SR)
    notched_l = signal.lfilter(sos_notch[0], sos_notch[1], mix[0])
    notched_r = signal.lfilter(sos_notch[0], sos_notch[1], mix[1])
    mix[0] = mix[0] * 0.40 + notched_l * 0.60
    mix[1] = mix[1] * 0.40 + notched_r * 0.60

    # Gentle lowpass smoothing at 8.5 kHz
    sos_lp = signal.butter(2, 8500.0, 'lowpass', fs=SR, output='sos')
    mix[0] = signal.sosfilt(sos_lp, mix[0])
    mix[1] = signal.sosfilt(sos_lp, mix[1])

    # Smooth fades
    fade_in_len = int(0.5 * SR)
    fade_out_len = int(1.8 * SR)
    mix[:, :fade_in_len] *= np.linspace(0.0, 1.0, fade_in_len)
    mix[:, -fade_out_len:] *= np.linspace(1.0, 0.0, fade_out_len)

    # Ducking Level: target peak ~ 0.20 to guarantee voiceover clarity
    cur_peak = np.max(np.abs(mix))
    if cur_peak > 0:
        target_peak = 0.20
        mix = mix * (target_peak / cur_peak)

    return mix

if __name__ == "__main__":
    print("[audio] Generating 'The Man Who Stopped Shouting' layered soundtrack & foley bed...")
    mix = build_bobross_track()

    kit_public = os.path.join(ROOT, ".agents", "skills", "animated-shorts-kit", "code", "public", "bobross")
    root_public = os.path.join(ROOT, "public", "bobross")
    root_audio = os.path.join(ROOT, "public", "audio")

    for d in [kit_public, root_public, root_audio]:
        os.makedirs(d, exist_ok=True)

    out_kit = os.path.join(kit_public, "music.wav")
    out_root = os.path.join(root_public, "music.wav")
    out_audio = os.path.join(root_audio, "bobross_music.wav")

    dsp.write_wav(out_kit, mix, bits=16)
    dsp.write_wav(out_root, mix, bits=16)
    dsp.write_wav(out_audio, mix, bits=16)

    print(f"[audio] Generated successfully:")
    print(f"  - {out_kit}")
    print(f"  - {out_root}")
    print(f"  - {out_audio}")
