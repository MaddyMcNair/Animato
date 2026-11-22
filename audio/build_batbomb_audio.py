import os
import sys
import json
import wave
import subprocess
import numpy as np

SR = 48000

def synth_whoosh(dur=0.45, center_freq=800, f_end=350, amp=0.14):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    noise = np.random.uniform(-1, 1, len(t))
    env = np.sin(np.pi * (t / dur)) ** 2
    freq = np.linspace(center_freq, f_end, len(t))
    mod = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    out = noise * env * 0.6 + mod * env * 0.2
    return (out * amp).astype(np.float32)

def synth_pop(dur=0.08, f0=750, f1=180, amp=0.18):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = np.geomspace(f0, f1, len(t))
    phase = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 60)
    out = np.sin(phase) * env
    return (out * amp).astype(np.float32)

def synth_crackle(dur=1.5, density=35, amp=0.12):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    out = np.zeros(len(t), dtype=np.float32)
    n_clicks = int(dur * density)
    times = np.random.randint(0, len(t) - 500, n_clicks)
    for idx in times:
        click_len = np.random.randint(80, 400)
        cf = np.random.uniform(1200, 4500)
        ct = np.linspace(0, click_len / SR, click_len)
        click = np.sin(2 * np.pi * cf * ct) * np.exp(-ct * 300) * np.random.uniform(0.3, 1.0)
        out[idx:idx+click_len] += click
    return out * amp

def read_wav(path):
    with wave.open(path, 'rb') as w:
        n_channels = w.getnchannels()
        sampwidth = w.getsampwidth()
        framerate = w.getframerate()
        n_frames = w.getnframes()
        data = w.readframes(n_frames)
        if sampwidth == 2:
            arr = np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768.0
        elif sampwidth == 3:
            raw = np.frombuffer(data, dtype=np.uint8).reshape(-1, 3)
            padded = np.column_stack([np.zeros(len(raw), dtype=np.uint8), raw])
            arr = padded.view(np.int32).flatten().astype(np.float32) / 2147483648.0
        elif sampwidth == 4:
            arr = np.frombuffer(data, dtype=np.int32).astype(np.float32) / 2147483648.0
        if n_channels == 2:
            arr = arr.reshape(-1, 2)
        else:
            arr = np.column_stack([arr, arr])
        return arr, framerate

def write_wav(path, arr, sr=SR):
    arr = np.clip(arr, -0.98, 0.98)
    int16_data = (arr * 32767.0).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(int16_data.tobytes())

def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    voice_wav_path = os.path.join(root, "voice", "batbomb", "voice.wav")
    voice_arr, sr = read_wav(voice_wav_path)
    dur_sec = len(voice_arr) / sr
    total_samples = len(voice_arr)
    
    mix = np.zeros((total_samples, 2), dtype=np.float32)
    mix[:, :] += voice_arr
    
    sfx = np.zeros((total_samples, 2), dtype=np.float32)
    
    def add_sfx(sound, t_sec, pan=0.0):
        idx = int(t_sec * sr)
        l = len(sound)
        if idx + l > len(sfx):
            l = len(sfx) - idx
        if l <= 0:
            return
        left_gain = np.sqrt(0.5 * (1.0 - pan))
        right_gain = np.sqrt(0.5 * (1.0 + pan))
        sfx[idx:idx+l, 0] += sound[:l] * left_gain
        sfx[idx:idx+l, 1] += sound[:l] * right_gain

    # S2: Bat swarm pouring out of cave (fluttering whooshes)
    add_sfx(synth_whoosh(0.6, 600, 300, amp=0.15), 6.0, pan=-0.2)
    add_sfx(synth_whoosh(0.5, 750, 400, amp=0.12), 6.8, pan=0.2)
    
    # S3: Question mark pops above bat with fire pack
    add_sfx(synth_pop(0.08, 650, 220, amp=0.18), 14.0)
    
    # S5: President stamps letter WORTH A LOOK
    add_sfx(synth_pop(0.12, 350, 90, amp=0.25), 23.9)
    
    # S7: Bat shakes off bomb / fridge door click
    add_sfx(synth_pop(0.06, 500, 150, amp=0.14), 28.3)
    add_sfx(synth_pop(0.09, 420, 120, amp=0.16), 33.7)
    
    # S8: Casing drops out of plane
    add_sfx(synth_whoosh(0.8, 450, 180, amp=0.18), 36.2)
    
    # S9: Casing pops open in the sky
    add_sfx(synth_pop(0.14, 520, 140, amp=0.22), 38.6)
    add_sfx(synth_whoosh(0.7, 700, 320, amp=0.16), 39.2)
    # Cat thunder rumble
    add_sfx(synth_whoosh(0.9, 180, 80, amp=0.22), 48.2)
    
    # S11: Door left open, bats pour out
    add_sfx(synth_whoosh(0.5, 450, 250, amp=0.16), 58.8)
    add_sfx(synth_whoosh(0.7, 800, 350, amp=0.22), 60.3, pan=-0.3)
    add_sfx(synth_whoosh(0.8, 900, 400, amp=0.24), 61.5, pan=0.3)
    
    # S12: Tiny bombs go off (pops) and fire crackle
    add_sfx(synth_pop(0.10, 480, 120, amp=0.25), 68.3, pan=-0.2)
    add_sfx(synth_pop(0.09, 550, 150, amp=0.22), 69.1, pan=0.3)
    add_sfx(synth_pop(0.11, 420, 100, amp=0.25), 69.9, pan=0.0)
    # Crackle of burning hangar & car
    add_sfx(synth_crackle(4.5, density=45, amp=0.20), 68.5)
    add_sfx(synth_crackle(4.0, density=35, amp=0.16), 71.5)
    # Few bats fly off into purple sky
    add_sfx(synth_whoosh(0.8, 650, 300, amp=0.16), 74.5)

    mix += sfx
    
    # Target -14.9 LUFS integrated
    raw_wav = os.path.join(root, "audio", "raw_mix.wav")
    write_wav(raw_wav, mix)
    
    mix_wav = os.path.join(root, "audio", "mix.wav")
    public_mix_wav = os.path.join(root, "public", "audio", "mix.wav")
    
    # Use ffmpeg loudnorm to hit exactly -14.9 LUFS with True Peak < -1.5 dBTP
    cmd = [
        "ffmpeg", "-y", "-i", raw_wav,
        "-af", "loudnorm=I=-14.9:LRA=7.0:tp=-1.5",
        "-c:a", "pcm_s16le", mix_wav
    ]
    subprocess.run(cmd, check=True)
    import shutil
    shutil.copy2(mix_wav, public_mix_wav)
    
    print(f"[SUCCESS] Re-mastered mix to -14.9 LUFS at {mix_wav} and {public_mix_wav}")

if __name__ == "__main__":
    main()
