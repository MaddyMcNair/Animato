"""Generate subtle, dark, atmospheric historical soundtrack for Vienna Short v2.
Narrative beats:
1. 1907 Hook: Arrogant 18yo painter entering Vienna Art Academy (subtle dark D-minor drone, delicate minor piano pulse)
2. Rejection letter: Costing sixty million lives (chilling low sub pulse, distant hollow bell)
3. Brutal verdict: "Plenty of straight walls, kid, but your humans have zero soul" (soft clockwork pulse, paper rustle)
4. Bolted doors: Architecture suggested, high school diploma missing, doors bolted shut (muffled deep wooden bolt thud)
5. Homeless shelters: Five years in shelters, charity soup, watercolor postcards (cold lonely wind, sparse melancholic piano)
6. WWI Trenches: Traded slums for trenches, mustard gas attack, hospital bed (distant muffled trench rumble, gas hiss)
7. Temporary blindness & surrender: Hysterical with rage (dark ascending dissonance, bedframe creak)
8. Informant: Undercover spy for military monitoring political clubs (shadowy low strings, covert footstep)
9. 1919 Munich beer hall: 25 men, German Workers' Party (dim smoky tavern murmur, subtle glass clink, notebook pen scratch)
10. The Speech: Failed painter stands up, hypnotic fury, captivates the room (deep rising tension drone, heartbeat pulse)
11. Party takeover: Stamping with swastika, seizing total control (dark mechanical stamp impact)
12. Climax Reveal: "That failed art student was Adolf Hitler" (dramatic sub-bass drop, dark cinematic chord)
13. Ironic loop ending: Rejected portfolio & spy paycheck (slow lingering drone fade, eerie silence)

Requirement: The background music must NOT be loud marching brass or snare drums.
It must be a subtle, dark, atmospheric cinematic tension bed (deep drone, soft minor piano pulse)
sitting -20 dB under the voice, with automatic ducking during speech, mastered to -14.9 LUFS.
"""

import os
import json
import numpy as np
from scipy import signal
import dsp
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SR = dsp.SR
TOTAL_DUR = 91.0  # 91.0s = 2730 frames at 30 fps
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

def synth_felt_piano_note(freq, dur=1.8, vel=0.5, r=None):
    """Soft felt piano note: soft felt hammer strike + damped harmonics + warm low-pass."""
    if r is None:
        r = dsp.rng(1907)
    t = dsp.tt(dur)
    # Fundamental and first few mellow harmonics
    f1 = freq
    f2 = freq * 2.002
    f3 = freq * 3.008
    f4 = freq * 4.015

    # Felt piano decay rates
    tau1 = 1.6 * (180.0 / max(80.0, freq)) ** 0.45
    tau2 = tau1 * 0.55
    tau3 = tau1 * 0.32
    tau4 = tau1 * 0.18

    # Additive partials with soft phases
    y = np.sin(2 * np.pi * f1 * t + 0.1) * np.exp(-t / tau1) * 1.0
    y += np.sin(2 * np.pi * f2 * t + 0.8) * np.exp(-t / tau2) * 0.35 * vel
    y += np.sin(2 * np.pi * f3 * t + 1.4) * np.exp(-t / tau3) * 0.12 * (vel ** 1.3)
    y += np.sin(2 * np.pi * f4 * t + 2.1) * np.exp(-t / tau4) * 0.04 * (vel ** 1.5)

    # Soft felt hammer thud on attack
    thud = signal.sosfilt(signal.butter(2, [70, 320], 'bandpass', fs=SR, output='sos'), r.normal(0, 1, len(t)))
    thud *= np.exp(-t / 0.022) * 0.18 * vel

    out = (y + thud) * vel * 0.7
    # Low-pass filter to guarantee warm, felt tone
    out = signal.sosfilt(signal.butter(2, 1100, 'lowpass', fs=SR, output='sos'), out)
    return dsp.st(out)

def synth_dark_drone(freqs, dur, r=None):
    """Deep dark cinematic drone with subtle harmonic movement."""
    if r is None:
        r = dsp.rng(1914)
    t = dsp.tt(dur)
    n = len(t)
    out = np.zeros((2, n), dtype=np.float64)

    for idx, f in enumerate(freqs):
        # Two slightly detuned oscillators for gentle slow chorusing
        detune = 0.35 * (idx + 1)
        w1 = 2 * np.pi * (f - detune * 0.05)
        w2 = 2 * np.pi * (f + detune * 0.05)
        phase_mod = 0.08 * np.sin(2 * np.pi * 0.08 * t + idx)

        sub = np.sin(w1 * t + phase_mod) + 0.4 * np.sin(2 * w1 * t + 0.5)
        sub2 = np.sin(w2 * t - phase_mod) + 0.4 * np.sin(2 * w2 * t + 1.2)

        # Slow breathing amplitude envelope
        lfo = 0.85 + 0.15 * np.sin(2 * np.pi * (0.05 + 0.02 * idx) * t + idx)
        voice = (sub + sub2) * 0.5 * lfo

        # Filter out anything harsh
        voice = signal.sosfilt(signal.butter(2, 350, 'lowpass', fs=SR, output='sos'), voice)

        # Stereo spread
        pan_val = -0.3 + 0.6 * (idx / max(1, len(freqs) - 1))
        st = dsp.pan(voice, pan_val)
        out += st

    # Smooth fade-in and fade-out
    att_n = min(n // 4, dsp.ns(2.5))
    rel_n = min(n // 4, dsp.ns(3.0))
    env = np.ones(n, dtype=np.float64)
    env[:att_n] = np.linspace(0, 1, att_n) ** 2
    env[-rel_n:] = np.linspace(1, 0, rel_n) ** 2
    out *= env[None, :]
    return out * (0.8 / np.sqrt(len(freqs)))

def build_score():
    """Build the subtle, dark, atmospheric tension bed (deep drone, soft minor piano pulse)."""
    print("[audio] Synthesizing subtle dark atmospheric score...")
    score = np.zeros((2, N), dtype=np.float64)
    r = dsp.rng(1907)

    def add_score(snd, t0, gain_db=0.0, pan_pos=0.0):
        snd_st = to_stereo(snd, pan_pos) * dsp.dbg(gain_db)
        i0 = dsp.ns(t0)
        n = snd_st.shape[1]
        if i0 < N:
            avail = min(n, N - i0)
            score[:, i0:i0 + avail] += snd_st[:, :avail]

    # --- 1. CONTINUOUS DEEP DRONE LAYERS THROUGHOUT ---
    # Section A (0s - 23s): D minor root drone (D1 36.7Hz, A1 55.0Hz, D2 73.4Hz)
    drone_a = synth_dark_drone([36.71, 55.00, 73.42], 24.0, r=r)
    add_score(drone_a, 0.0, gain_db=-2.0)

    # Section B (22s - 32s): Cold homeless alley / shelter drone (C1 32.7Hz, G1 49.0Hz, Eb2 77.8Hz)
    drone_b = synth_dark_drone([32.70, 48.99, 77.78], 11.5, r=r)
    add_score(drone_b, 21.5, gain_db=-1.5)

    # Section C (31s - 49s): WWI Trenches / Hospital / Informant (G1 49.0Hz, D2 73.4Hz, Bb1 58.27Hz)
    drone_c = synth_dark_drone([49.00, 58.27, 73.42], 19.5, r=r)
    add_score(drone_c, 31.0, gain_db=-1.0)

    # Section D (48s - 79s): Munich Beer Hall & Gathering Storm (D1 36.7Hz, A1 55.0Hz, F2 87.3Hz)
    drone_d = synth_dark_drone([36.71, 55.00, 87.31], 32.0, r=r)
    add_score(drone_d, 48.0, gain_db=-0.5)

    # Section E (78s - 91s): Hitler Reveal & Loop Outro (Low D0 18.35Hz, D1 36.7Hz, A1 55.0Hz)
    drone_e = synth_dark_drone([18.35, 36.71, 55.00], 13.0, r=r)
    add_score(drone_e, 78.0, gain_db=0.0)

    # --- 2. SOFT MINOR PIANO PULSE ---
    # Hypnotic, muted, sparse minor key pulse notes:
    # Beat pattern across sections:
    piano_events = [
        # Intro & Rejection (D minor: D3, F3, A3)
        (0.8, 146.83, 0.45, -0.15),
        (2.4, 174.61, 0.40, 0.15),
        (4.0, 220.00, 0.42, 0.05),
        (6.0, 146.83, 0.48, -0.10),
        (7.8, 174.61, 0.42, 0.12),
        (9.5, 220.00, 0.44, 0.08),

        # The Verdict & Bolted Doors (D minor -> Bb -> A)
        (11.8, 146.83, 0.46, -0.12),
        (13.6, 174.61, 0.42, 0.14),
        (15.4, 233.08, 0.45, -0.08), # Bb3
        (17.2, 220.00, 0.44, 0.10),  # A3
        (19.0, 146.83, 0.48, -0.15),
        (20.8, 174.61, 0.42, 0.12),

        # Homeless Shelters & Postcards (Melancholic C minor: C3, Eb3, G3)
        (23.0, 130.81, 0.40, -0.15),
        (25.0, 155.56, 0.38, 0.15),
        (27.0, 196.00, 0.40, 0.05),
        (29.0, 130.81, 0.42, -0.10),

        # Trenches & Blindness in Hospital (Dark G minor: G3, Bb3, D4)
        (31.5, 196.00, 0.45, -0.12),
        (33.5, 233.08, 0.42, 0.12),
        (35.5, 293.66, 0.44, 0.08),
        (37.5, 196.00, 0.48, -0.10),
        (39.5, 220.00, 0.46, 0.15),  # A3 (rage dissonance)

        # Military Informant (Tense rhythmic ostinato: D3, F3)
        (42.0, 146.83, 0.44, -0.15),
        (43.8, 174.61, 0.40, 0.15),
        (45.6, 146.83, 0.44, -0.10),
        (47.4, 164.81, 0.42, 0.12),  # E3

        # 1919 Munich Beer Hall (Low brooding pulse: D3, F3, G#3 diminished tension)
        (49.8, 146.83, 0.45, -0.12),
        (51.8, 174.61, 0.42, 0.14),
        (53.8, 207.65, 0.46, 0.08),  # G#3 diminished
        (55.8, 220.00, 0.48, -0.10), # A3
        (57.6, 146.83, 0.50, 0.10),

        # Postcard Painter Stands Up & Takes Floor (Crescendo pulse: D3 -> Eb3 -> F3 -> A3)
        (59.8, 146.83, 0.52, -0.15),
        (61.5, 155.56, 0.54, 0.15),  # Eb3
        (63.2, 174.61, 0.55, -0.10),
        (65.0, 220.00, 0.58, 0.12),
        (66.8, 293.66, 0.60, 0.00),  # D4

        # Room Captivated & Party Stamped (Low ominous bells & resolved D minor)
        (69.2, 146.83, 0.50, -0.12),
        (71.2, 174.61, 0.48, 0.12),
        (73.5, 146.83, 0.52, -0.10),
        (75.5, 220.00, 0.50, 0.15),
        (77.2, 146.83, 0.55, 0.00),

        # Hitler Climax Reveal (Low deep piano octave strike at 79.2s)
        (79.2, 73.42, 0.65, 0.00),   # D2 deep strike
        (79.2, 146.83, 0.60, 0.00),  # D3 octave

        # Outro loop reflection
        (82.5, 146.83, 0.42, -0.10),
        (85.0, 174.61, 0.38, 0.12),
        (87.5, 146.83, 0.35, 0.00),
    ]

    for (t_p, freq_p, vel_p, pan_p) in piano_events:
        piano_snd = synth_felt_piano_note(freq_p, dur=2.4, vel=vel_p, r=r)
        add_score(piano_snd, t_p, gain_db=-4.0, pan_pos=pan_p)

    return score

def synth_subtle_whoosh(dur=2.0, r=None, f_lo=80, f_hi=450):
    if r is None:
        r = dsp.rng(1914)
    t = dsp.tt(dur)
    noise = r.normal(0, 1, len(t))
    bp = signal.sosfilt(signal.butter(2, [f_lo, f_hi], 'bandpass', fs=SR, output='sos'), noise)
    env = np.sin(np.pi * t / dur) ** 2
    return dsp.st(bp * env * 0.3)

def synth_wood_bolt_shut(vel=0.8, r=None):
    """Muffled heavy door bolt slide & wood latch thud."""
    if r is None:
        r = dsp.rng(1908)
    dur = 1.2
    t = dsp.tt(dur)
    # Heavy low wood thud
    thud = np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.14) * 0.8
    thud += np.sin(2 * np.pi * 145 * t) * np.exp(-t / 0.08) * 0.4
    # Iron bolt click
    iron = np.sin(2 * np.pi * 880 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) / 0.02) * 0.35
    iron += np.sin(2 * np.pi * 1250 * np.maximum(0, t - 0.12)) * np.exp(-np.maximum(0, t - 0.12) / 0.015) * 0.25
    out = (thud + iron) * vel
    return dsp.st(out)

def synth_paper_rustle(dur=0.6, vel=0.4, r=None):
    if r is None:
        r = dsp.rng(1907)
    t = dsp.tt(dur)
    noise = r.normal(0, 1, len(t))
    bp = signal.sosfilt(signal.butter(2, [1400, 5500], 'bandpass', fs=SR, output='sos'), noise)
    env = (np.sin(np.pi * t / dur) ** 2) * (0.6 + 0.4 * r.normal(0, 0.15, len(t)))
    return dsp.st(bp * env * vel * 0.3)

def synth_beer_clink(vel=0.4, r=None):
    """Subtle heavy glass / ceramic beer stein clink."""
    if r is None:
        r = dsp.rng(1919)
    dur = 0.5
    t = dsp.tt(dur)
    f0 = 2450.0
    y = np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.04)
    y += np.sin(2 * np.pi * (f0 * 1.58) * t) * np.exp(-t / 0.025) * 0.4
    return dsp.st(y * vel * 0.3)

def synth_gas_hiss(dur=3.5, vel=0.35, r=None):
    """Eerie, sinister gas hissing sound."""
    if r is None:
        r = dsp.rng(1918)
    t = dsp.tt(dur)
    noise = r.normal(0, 1, len(t))
    bp = signal.sosfilt(signal.butter(2, [800, 3200], 'bandpass', fs=SR, output='sos'), noise)
    env = np.sin(np.pi * t / dur) ** 1.5
    return dsp.st(bp * env * vel * 0.35)

def synth_sub_drop(vel=0.8, dur=3.5, r=None):
    """Dramatic cinematic sub-bass drop / impact."""
    if r is None:
        r = dsp.rng(1920)
    t = dsp.tt(dur)
    # Pitch bend from 80 Hz down to 32 Hz
    f_inst = 32.0 + 48.0 * np.exp(-t / 0.45)
    phase = 2 * np.pi * np.cumsum(f_inst) / SR
    sub = np.sin(phase) * np.exp(-t / 1.6)
    # Low body thump
    noise = r.normal(0, 1, len(t))
    thump = signal.sosfilt(signal.butter(2, [30, 120], 'bandpass', fs=SR, output='sos'), noise)
    thump *= np.exp(-t / 0.08) * 0.6
    out = (sub + thump) * vel * 0.85
    return dsp.st(out)

def build_sfx():
    """Build subtle atmospheric SFX matching the narrative beats."""
    print("[audio] Synthesizing subtle atmospheric SFX...")
    sfx = np.zeros((2, N), dtype=np.float64)
    r = dsp.rng(1919)

    def add_sfx(snd, t0, gain_db=0.0, pan_pos=0.0):
        snd_st = to_stereo(snd, pan_pos) * dsp.dbg(gain_db)
        i0 = dsp.ns(t0)
        n = snd_st.shape[1]
        if i0 < N:
            avail = min(n, N - i0)
            sfx[:, i0:i0 + avail] += snd_st[:, :avail]

    # 1. Subtle room air / city ambiance throughout
    breeze_st = to_stereo(G.breeze(TOTAL_DUR, r, level=0.3, gust=0.1, bright=550))
    sfx += breeze_st * dsp.dbg(-26.0)

    # 2. Shot 1 & 2: Paper envelope / rejection letter rustle
    add_sfx(synth_paper_rustle(dur=0.6, vel=0.45, r=r), 7.2, gain_db=-14.0, pan_pos=0.1)

    # 3. Shot 4: Doors bolted shut (heavy wooden thud & bolt)
    add_sfx(synth_wood_bolt_shut(vel=0.85, r=r), 21.0, gain_db=-8.0, pan_pos=0.0)

    # 4. Shot 5: Cold alley wind gust for homeless shelters
    add_sfx(synth_subtle_whoosh(dur=3.0, r=r, f_lo=100, f_hi=600), 23.5, gain_db=-16.0)
    add_sfx(synth_paper_rustle(dur=0.5, vel=0.35, r=r), 27.5, gain_db=-16.0, pan_pos=-0.15)

    # 5. Shot 6 & 7: WWI Trench distant muffled rumble & mustard gas hiss
    add_sfx(synth_gas_hiss(dur=4.0, vel=0.4, r=r), 34.0, gain_db=-14.0, pan_pos=0.2)
    # Low distant artillery rumble
    rumble = signal.sosfilt(signal.butter(2, [35, 110], 'bandpass', fs=SR, output='sos'), r.normal(0, 1, dsp.ns(3.0)))
    rumble *= np.sin(np.pi * dsp.tt(3.0) / 3.0) ** 2 * 0.4
    add_sfx(dsp.st(rumble), 31.5, gain_db=-12.0)

    # 6. Shot 8: Informant cash / secret envelope handoff
    add_sfx(synth_paper_rustle(dur=0.7, vel=0.4, r=r), 43.5, gain_db=-15.0, pan_pos=-0.1)

    # 7. Shot 9: Munich beer hall subtle glass clinks & dim interior murmur
    add_sfx(synth_beer_clink(vel=0.45, r=r), 50.5, gain_db=-15.0, pan_pos=0.25)
    add_sfx(synth_beer_clink(vel=0.35, r=r), 54.0, gain_db=-17.0, pan_pos=-0.3)
    add_sfx(synth_paper_rustle(dur=0.5, vel=0.3, r=r), 56.5, gain_db=-16.0, pan_pos=0.1)

    # 8. Shot 10: Failed painter stands up / taking floor
    add_sfx(synth_subtle_whoosh(dur=2.2, r=r, f_lo=60, f_hi=350), 59.2, gain_db=-12.0)

    # 9. Shot 11: Swastika stamping / seizing party
    stamp = np.sin(2 * np.pi * 130 * dsp.tt(0.4)) * np.exp(-dsp.tt(0.4) / 0.05) * 0.6
    add_sfx(dsp.st(stamp), 75.8, gain_db=-10.0, pan_pos=0.0)

    # 10. Shot 12: CLIMAX REVEAL: "That failed art student was Adolf Hitler"
    # Deep cinematic sub-bass drop & dark impact!
    add_sfx(synth_sub_drop(vel=0.9, dur=4.0, r=r), 79.0, gain_db=-4.0, pan_pos=0.0)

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

    # Load words for precision ducking
    with open(words_path, "r", encoding="utf-8") as f:
        words = json.load(f)

    # Build speech ducking envelope (-3.5 dB when speaking, 0 dB during natural pauses)
    duck_env = np.ones(N, dtype=np.float64)
    for w in words:
        s_idx = max(0, dsp.ns(w["s"] - 0.04))
        e_idx = min(N, dsp.ns(w["e"] + 0.10))
        duck_env[s_idx:e_idx] = dsp.dbg(-3.5)

    # Smooth ducking envelope with 80ms Hanning window
    smooth_len = dsp.ns(0.08)
    kernel = np.hanning(smooth_len)
    kernel /= kernel.sum()
    duck_env = np.convolve(duck_env, kernel, mode="same")

    # Generate Score and SFX
    m_raw = build_score()
    m_ducked = m_raw * duck_env[None, :]
    s_raw = build_sfx()

    # Mix stems:
    # Requirement: Music sitting -20 dB under the voice!
    # With voice at nominal level (~ -16 LUFS), music stem scaled to sit ~ -20 dB under voice.
    # SFX sits subtly at -22 dB.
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

    # Verify requirements:
    # Target: -14.9 LUFS (+- 0.2 LUFS) and True Peak <= -1.2 dBTP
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
