"""Generate subtle, dark, atmospheric historical soundtrack for Video 1:
"The Only Surgery in History with a 300% Mortality Rate 💀".

Narrative sound design:
- Crisp, close-mic voice narration at -14.9 LUFS.
- Subtle, quiet, dark ticking tension bed (deep Victorian clockwork ticking, dark drone, soft cello/piano tension pulse)
  sitting -20 dB below voice with automatic ducking during speech.
- Foley SFX:
  1. Pocket watch tick (crisp mechanical double-tick) around 23-28s.
  2. Scalpel / bone saw scrape & high-speed whoosh blur around 30-36s.
  3. Clean finger snip & sharp gasp around 38-41s.
  4. Whip & crisp fabric tear / slash around 42-45s.
  5. Crowd intake gasp & doctor collapse thud around 46-50s.
  6. Dark hospital toll bell around 51-54s.
  7. Three heavy sub-bass death tolls for "One operation. One patient. Three dead bodies." around 55-59s.
  8. Ironic closing tick and soft dark fade.
"""

import os
import sys
import json
import numpy as np
from scipy import signal

# Add current dir to path to import dsp, instruments, sfx_gen
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
ROOT = os.path.dirname(HERE)

import dsp
import instruments as I
import sfx_gen as G

SR = dsp.SR
TOTAL_DUR = 67.0  # 67.0s = 2010 frames at 30 fps
N = dsp.ns(TOTAL_DUR)

def to_stereo(x, pan_pos=0.0):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        return dsp.pan(x, pan_pos)
    elif x.ndim == 2:
        if x.shape[0] == 2:
            return x
        elif x.shape[1] == 2:
            return x.T
        else:
            return dsp.pan(x.ravel(), pan_pos)
    return x

def synth_clock_tick(dur=0.045, high=False, r=None):
    """Crisp antique pocket watch / grandfather clock mechanical tick."""
    if r is None:
        r = dsp.rng(1847)
    t = dsp.tt(dur)
    f0 = 2400.0 if high else 1650.0
    f1 = 4800.0 if high else 3300.0
    
    # Sharp impulse click
    impulse = np.exp(-t / 0.003) * np.sin(2 * np.pi * f0 * t)
    impulse += 0.5 * np.exp(-t / 0.0015) * np.sin(2 * np.pi * f1 * t)
    
    # Metal tooth escapement noise burst
    noise = r.normal(0, 1, len(t))
    sos = signal.butter(2, [1200, 5500], 'bandpass', fs=SR, output='sos')
    burst = signal.sosfilt(sos, noise) * np.exp(-t / 0.008) * 0.4
    
    # Wood case subtle body resonance
    f_body = 380.0
    body = np.sin(2 * np.pi * f_body * t) * np.exp(-t / 0.025) * 0.25
    
    out = impulse + burst + body
    return dsp.st(out * 0.8)

def synth_saw_scrape(dur=0.65, r=None):
    """Bone saw / scalpel blade scraping bone and metal."""
    if r is None:
        r = dsp.rng(1847)
    t = dsp.tt(dur)
    noise = r.normal(0, 1, len(t))
    
    # Multi-band metallic resonance
    sos1 = signal.butter(3, [2200, 4800], 'bandpass', fs=SR, output='sos')
    sos2 = signal.butter(3, [800, 1600], 'bandpass', fs=SR, output='sos')
    grit = signal.sosfilt(sos1, noise) * 0.6 + signal.sosfilt(sos2, noise) * 0.4
    
    # Teeth friction modulation (fast reciprocating stroke)
    lfo = 0.5 + 0.5 * np.sin(2 * np.pi * 14.0 * t)
    grit = grit * lfo
    
    # Attack and release envelope
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6
    out = grit * env
    return dsp.st(out * 0.7)

def synth_blade_whoosh(dur=0.35, r=None):
    """High-speed blade whoosh blur."""
    if r is None:
        r = dsp.rng(1848)
    t = dsp.tt(dur)
    noise = r.normal(0, 1, len(t))
    
    # Pitch sweep down simulating Doppler of fast blade
    f_center = np.linspace(3500, 800, len(t))
    sweep = np.zeros(len(t))
    phase = 0.0
    for i in range(len(t)):
        phase += 2 * np.pi * f_center[i] / SR
        sweep[i] = np.sin(phase)
    
    sos = signal.butter(2, [600, 3200], 'bandpass', fs=SR, output='sos')
    air = signal.sosfilt(sos, noise)
    
    env = np.sin(np.pi * (t / dur)) ** 1.5
    out = (air * 0.7 + sweep * 0.15) * env
    return dsp.st(out)

def synth_cloth_slash(dur=0.28, r=None):
    """Sharp whip & fabric tearing sound (coattails slashed)."""
    if r is None:
        r = dsp.rng(1849)
    t = dsp.tt(dur)
    noise = r.normal(0, 1, len(t))
    
    # High frequency tear + sharp snap
    sos_tear = signal.butter(3, [1500, 6500], 'bandpass', fs=SR, output='sos')
    tear = signal.sosfilt(sos_tear, noise)
    
    # Whip crack front edge
    crack = np.exp(-t / 0.005) * np.sin(2 * np.pi * 2800 * t)
    
    env = np.exp(-t / 0.06)
    out = (tear * 0.75 + crack * 0.6) * env
    return dsp.st(out * 0.85)

def synth_thud_collapse(dur=1.2, r=None):
    """Heavy spectator collapse onto wooden floor."""
    if r is None:
        r = dsp.rng(1850)
    t = dsp.tt(dur)
    # Heavy low frequency thump (body impact)
    f0 = np.linspace(85, 35, len(t))
    phase = np.cumsum(2 * np.pi * f0 / SR)
    thump = np.sin(phase) * np.exp(-t / 0.18)
    
    # Wooden floor resonance
    wood_f = 145.0
    wood = np.sin(2 * np.pi * wood_f * t) * np.exp(-t / 0.28) * 0.5
    
    # Scuff / fabric rustle
    noise = r.normal(0, 1, len(t))
    sos = signal.butter(2, [300, 1800], 'bandpass', fs=SR, output='sos')
    rustle = signal.sosfilt(sos, noise) * np.exp(-t / 0.12) * 0.3
    
    out = thump + wood + rustle
    return dsp.st(out * 0.9)

def synth_crowd_gasp(dur=1.4, r=None):
    """Amphitheater spectator collective sharp gasp."""
    if r is None:
        r = dsp.rng(1851)
    t = dsp.tt(dur)
    noise = r.normal(0, 1, len(t))
    
    # Formant filter around 900 Hz & 2200 Hz (open throat gasp intake)
    sos1 = signal.butter(2, [750, 1150], 'bandpass', fs=SR, output='sos')
    sos2 = signal.butter(2, [1800, 2600], 'bandpass', fs=SR, output='sos')
    intake = signal.sosfilt(sos1, noise) * 0.5 + signal.sosfilt(sos2, noise) * 0.5
    
    # Quick rise intake then slow dispersion
    env = np.sin(np.pi * np.clip(t / 0.5, 0, 1)) ** 2 * np.exp(-t / 0.8)
    out = intake * env
    return dsp.st(out * 0.6)

def synth_death_impact(dur=2.8, r=None):
    """Massive dramatic sub-bass death impact for 'One operation. One patient. Three dead bodies.'"""
    if r is None:
        r = dsp.rng(1852)
    t = dsp.tt(dur)
    # Deep sub sine sweep 65 Hz -> 28 Hz
    f = np.linspace(65, 28, len(t))
    sub = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-t / 0.85)
    
    # Hollow bronze bell overtone (funeral chime)
    bell = (np.sin(2 * np.pi * 220.0 * t) * 0.4 + np.sin(2 * np.pi * 440.0 * t) * 0.2) * np.exp(-t / 1.4)
    
    # Subtle wood / stone chest thud
    thud = np.sin(2 * np.pi * 110.0 * t) * np.exp(-t / 0.08) * 0.5
    
    out = sub * 0.8 + bell * 0.25 + thud * 0.4
    return dsp.st(out * 0.85)

def build_score():
    """Build subtle, dark ticking tension bed ducked -20 dB below voice."""
    score = np.zeros((2, N), dtype=np.float64)
    r = dsp.rng(184701)
    
    # 1. Dark Victorian background drone in D minor / A (D2=73.4Hz, A2=110Hz, F2=87.3Hz)
    t = dsp.tt(TOTAL_DUR)
    drone_d = np.sin(2 * np.pi * 73.42 * t) + 0.35 * np.sin(2 * np.pi * 146.83 * t)
    drone_a = np.sin(2 * np.pi * 110.00 * t + 0.5) + 0.25 * np.sin(2 * np.pi * 220.00 * t)
    
    # Slow breathing amplitude modulation (6-second cycle)
    lfo = 0.8 + 0.2 * np.sin(2 * np.pi * 0.16 * t)
    drone = (drone_d * 0.6 + drone_a * 0.4) * lfo * 0.35
    drone_st = dsp.pan(drone, -0.1)
    score += drone_st
    
    # 2. Continuous rhythmic antique clockwork tension ticks (every 0.5s = 120 bpm, Victorian urgency)
    tick_interval = 0.50
    num_ticks = int((TOTAL_DUR - 1.0) / tick_interval)
    for i in range(num_ticks):
        tick_time = i * tick_interval
        # Accelerate slightly during surgery beat (30s - 45s)
        is_hi = (i % 2 == 1)
        tick_snd = synth_clock_tick(dur=0.045, high=is_hi, r=r)
        
        # Tension builds between 12s and 45s
        tick_vol = 0.22
        if 28.0 <= tick_time <= 45.0:
            tick_vol = 0.35
        elif tick_time > 55.0:
            tick_vol = 0.15
            
        tick_st = tick_snd * tick_vol
        idx = dsp.ns(tick_time)
        n_spl = min(tick_st.shape[1], N - idx)
        if n_spl > 0:
            pan_pos = 0.15 if is_hi else -0.15
            score[:, idx:idx + n_spl] += to_stereo(tick_st[0, :n_spl], pan_pos)
            
    # 3. Soft minor piano tension pulses at pivotal narrative joints
    # (D minor chords: D3, F3, A3)
    pivot_times = [0.2, 8.5, 17.2, 23.4, 28.5, 35.0, 45.5, 50.8, 59.8]
    for pt in pivot_times:
        t_chord = dsp.tt(2.5)
        chord = (
            np.sin(2 * np.pi * 146.83 * t_chord) * np.exp(-t_chord / 1.5) * 0.5 +
            np.sin(2 * np.pi * 174.61 * t_chord) * np.exp(-t_chord / 1.2) * 0.35 +
            np.sin(2 * np.pi * 220.00 * t_chord) * np.exp(-t_chord / 1.0) * 0.25
        )
        chord_st = dsp.pan(chord * 0.18, 0.05)
        idx = dsp.ns(pt)
        n_spl = min(chord_st.shape[1], N - idx)
        if n_spl > 0:
            score[:, idx:idx + n_spl] += chord_st[:, :n_spl]
            
    return score

def build_sfx():
    """Build narrative foley sound effects stem."""
    sfx = np.zeros((2, N), dtype=np.float64)
    r = dsp.rng(184702)
    
    def add(snd, t_sec, gain_db=0.0, pan_pos=0.0):
        snd_st = to_stereo(snd, pan_pos) * dsp.dbg(gain_db)
        idx = dsp.ns(t_sec)
        n_spl = min(snd_st.shape[1], N - idx)
        if n_spl > 0:
            sfx[:, idx:idx + n_spl] += snd_st[:, :n_spl]
            
    # SFX 1: Clock / pocket watch clicks during spectators checking watches (24.0s - 27.5s)
    add(synth_clock_tick(0.06, high=True, r=r), 24.2, gain_db=1.0, pan_pos=-0.3)
    add(synth_clock_tick(0.06, high=False, r=r), 24.8, gain_db=0.5, pan_pos=0.3)
    add(synth_clock_tick(0.06, high=True, r=r), 25.5, gain_db=1.0, pan_pos=-0.2)
    add(synth_clock_tick(0.06, high=False, r=r), 26.2, gain_db=0.5, pan_pos=0.2)
    add(synth_clock_tick(0.06, high=True, r=r), 27.0, gain_db=1.5, pan_pos=0.0)
    
    # SFX 2: Scalpel / saw scrape & blade blur whooshes (30.5s - 34.5s)
    add(synth_saw_scrape(0.55, r=r), 31.0, gain_db=0.0, pan_pos=0.1)
    add(synth_blade_whoosh(0.35, r=r), 32.2, gain_db=2.0, pan_pos=-0.2)
    add(synth_saw_scrape(0.60, r=r), 33.1, gain_db=0.5, pan_pos=0.15)
    add(synth_blade_whoosh(0.30, r=r), 34.0, gain_db=2.5, pan_pos=0.2)
    
    # SFX 3: Leg bone amputation cut (35.2s - 36.5s)
    add(synth_saw_scrape(0.70, r=r), 35.5, gain_db=2.0, pan_pos=0.0)
    add(synth_blade_whoosh(0.32, r=r), 36.8, gain_db=2.5, pan_pos=-0.1)
    
    # SFX 4: Assistant's fingers severed: sharp snip + sharp cry/groan (38.8s - 40.5s)
    # Sharp surgical snip
    add(synth_saw_scrape(0.35, r=r), 39.0, gain_db=3.0, pan_pos=-0.25)
    add(synth_blade_whoosh(0.28, r=r), 39.2, gain_db=3.0, pan_pos=-0.2)
    
    # SFX 5: Whip blade back & slash coattails: fabric slash tear (42.8s - 44.5s)
    add(synth_blade_whoosh(0.25, r=r), 43.1, gain_db=3.0, pan_pos=0.25)
    add(synth_cloth_slash(0.32, r=r), 43.4, gain_db=4.0, pan_pos=0.3)
    
    # SFX 6: Spectator looks down, crowd gasp, spectator drops dead on floor with thud (46.0s - 49.5s)
    add(synth_crowd_gasp(1.3, r=r), 46.5, gain_db=1.0, pan_pos=0.0)
    add(synth_thud_collapse(1.4, r=r), 48.8, gain_db=3.5, pan_pos=0.2)
    
    # SFX 7: Hospital blood poisoning bell / toll (51.5s - 54.0s)
    t_bell = dsp.tt(2.5)
    bell = np.sin(2 * np.pi * 330.0 * t_bell) * np.exp(-t_bell / 1.6) * 0.4
    bell += np.sin(2 * np.pi * 660.0 * t_bell) * np.exp(-t_bell / 1.0) * 0.2
    add(dsp.st(bell), 51.5, gain_db=0.0, pan_pos=-0.2)
    add(dsp.st(bell), 53.2, gain_db=-1.0, pan_pos=0.2)
    
    # SFX 8: THE 3 DEATH TOLLS: "One operation. One patient. Three dead bodies."
    # 55.2s ("One operation") -> 56.5s ("One patient") -> 57.8s ("Three dead bodies")
    add(synth_death_impact(2.4, r=r), 55.2, gain_db=2.5, pan_pos=-0.3)
    add(synth_death_impact(2.4, r=r), 56.6, gain_db=3.0, pan_pos=0.0)
    add(synth_death_impact(3.2, r=r), 58.0, gain_db=4.5, pan_pos=0.3)
    
    # SFX 9: Final ironic double clock tick
    add(synth_clock_tick(0.06, high=True, r=r), 64.5, gain_db=0.0, pan_pos=0.0)
    add(synth_clock_tick(0.06, high=False, r=r), 65.0, gain_db=-1.0, pan_pos=0.0)
    
    return sfx

def main():
    voice_path = os.path.join(ROOT, "voice", "voice.wav")
    words_path = os.path.join(ROOT, "voice", "words.json")
    out_wav = os.path.join(ROOT, "audio", "mix.wav")
    public_wav = os.path.join(ROOT, "public", "audio", "mix.wav")
    
    print(f"[audio] Loading voice: {voice_path}")
    v_raw, sr = dsp.read_wav(voice_path)
    assert sr == SR, f"Expected {SR}Hz, got {sr}Hz"
    v = np.zeros((2, N), dtype=np.float64)
    v_len = min(v_raw.shape[1], N)
    if v_raw.shape[0] == 1:
        v[0, :v_len] = v_raw[0, :v_len]
        v[1, :v_len] = v_raw[0, :v_len]
    else:
        v[:, :v_len] = v_raw[:, :v_len]
        
    v_lufs = dsp.integrated(v)
    print(f"[audio] Voice integrated loudness: {v_lufs:.2f} LUFS")
    
    # Load words for automatic ducking
    with open(words_path, "r", encoding="utf-8") as f:
        words = json.load(f)
        
    # Build speech ducking envelope (-3.5 dB when speaking, 0 dB during natural pauses)
    duck_env = np.ones(N, dtype=np.float64)
    for w in words:
        s_idx = max(0, dsp.ns(w["s"] - 0.04))
        e_idx = min(N, dsp.ns(w["e"] + 0.10))
        duck_env[s_idx:e_idx] = dsp.dbg(-3.5)
        
    smooth_len = dsp.ns(0.08)
    kernel = np.hanning(smooth_len)
    kernel /= kernel.sum()
    duck_env = np.convolve(duck_env, kernel, mode="same")
    
    # Generate Score and SFX
    print("[audio] Synthesizing score and SFX stems...")
    m_raw = build_score()
    m_ducked = m_raw * duck_env[None, :]
    s_raw = build_sfx()
    
    # Mix stems:
    # Requirement: Subtle, quiet, dark ticking tension bed at -20 dB below voice with automatic ducking
    m_scaled = m_ducked * dsp.dbg(-20.0)
    s_scaled = s_raw * dsp.dbg(-8.0)
    
    # Pre-master mix
    mix_pre = v + m_scaled + s_scaled
    
    # Master to TARGET_LUFS (-14.9 LUFS) with true peak <= -1.2 dBTP
    target_lufs = -14.90
    ceil_lin = dsp.dbg(-1.35)  # Safe True Peak margin <= -1.2 dBTP
    mastered = mix_pre.copy()
    
    for iteration in range(8):
        cur_lufs = dsp.integrated(mastered)
        diff = target_lufs - cur_lufs
        if abs(diff) < 0.05:
            break
        mastered = mastered * dsp.dbg(diff)
        max_peak = np.abs(mastered).max()
        if max_peak > ceil_lin:
            mastered = np.tanh(mastered / ceil_lin) * ceil_lin
            
    final_lufs = dsp.integrated(mastered)
    final_tp = dsp.true_peak(mastered)
    print(f"[audio] Final Master: {final_lufs:.2f} LUFS, True Peak: {final_tp:.2f} dBTP")
    
    # Strict assertions
    assert abs(final_lufs - (-14.9)) <= 0.3, f"Loudness {final_lufs} out of range"
    assert final_tp <= -1.20, f"True peak {final_tp} exceeds -1.2 dBTP"
    
    # Write output wavs
    os.makedirs(os.path.dirname(out_wav), exist_ok=True)
    os.makedirs(os.path.dirname(public_wav), exist_ok=True)
    dsp.write_wav(out_wav, mastered, bits=24)
    dsp.write_wav(public_wav, mastered, bits=24)
    print(f"[audio] Successfully saved {out_wav} and {public_wav}")

if __name__ == "__main__":
    main()
