import os
import glob
import numpy as np
from PIL import Image
import cv2

REF_DIR = 'ref'
png_files = sorted(glob.glob(os.path.join(REF_DIR, '*.png')))
print(f"Found {len(png_files)} PNG files in {REF_DIR}")

# Select a representative spread of 15-20 frames
step = max(1, len(png_files) // 20)
sampled_files = png_files[::step][:20]

metrics = []

for fpath in sampled_files:
    fname = os.path.basename(fpath)
    img_bgr = cv2.imread(fpath)
    if img_bgr is None:
        continue
    h, w, _ = img_bgr.shape
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    img_hsv = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2HSV)
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    
    # Luminance metrics
    lum = gray.astype(np.float32) / 255.0
    p1 = np.percentile(lum, 1)
    p50 = np.percentile(lum, 50)
    p99 = np.percentile(lum, 99)
    rms_contrast = np.std(lum)
    
    # Saturation metrics
    sat = img_hsv[:, :, 1].astype(np.float32) / 255.0
    mean_sat = np.mean(sat)
    
    # Hue in darks vs lights
    dark_mask = lum < 0.25
    lit_mask = lum > 0.65
    
    hues = img_hsv[:, :, 0].astype(np.float32) * 2.0 # 0..360
    shadow_hue = np.median(hues[dark_mask]) if np.sum(dark_mask) > 100 else 0.0
    lit_hue = np.median(hues[lit_mask]) if np.sum(lit_mask) > 100 else 0.0
    
    # Sharpness (Laplacian variance)
    lap_var = cv2.Laplacian(gray, cv2.CV_64F).var()
    
    # Character detection heuristic: look for high edge ink density & skin tones in center region
    # Center crop for character
    mid_gray = gray[int(h*0.2):int(h*0.8), int(w*0.2):int(w*0.8)]
    mid_lap = cv2.Laplacian(mid_gray, cv2.CV_64F).var()
    # BG crop (top/far periphery)
    bg_gray = gray[int(h*0.05):int(h*0.35), int(w*0.05):int(w*0.95)]
    bg_lap = cv2.Laplacian(bg_gray, cv2.CV_64F).var()
    sharpness_ratio = bg_lap / max(1.0, mid_lap)
    
    metrics.append({
        'name': fname,
        'dim': f"{w}x{h}",
        'p1': p1,
        'p50': p50,
        'p99': p99,
        'contrast': rms_contrast,
        'sat': mean_sat,
        'shadow_hue': shadow_hue,
        'lit_hue': lit_hue,
        'lap_var': lap_var,
        'bg_sharp_ratio': sharpness_ratio
    })

print(f"{'Frame':<15} | {'Dim':<9} | {'P1':<5} | {'P50':<5} | {'P99':<5} | {'RMS':<5} | {'Sat':<5} | {'ShadH':<5} | {'LitH':<5} | {'LapVar':<7} | {'BGShape'}")
print("-" * 95)
for m in metrics:
    print(f"{m['name']:<15} | {m['dim']:<9} | {m['p1']:.3f} | {m['p50']:.3f} | {m['p99']:.3f} | {m['contrast']:.3f} | {m['sat']:.3f} | {m['shadow_hue']:5.1f} | {m['lit_hue']:5.1f} | {m['lap_var']:7.1f} | {m['bg_sharp_ratio']:.3f}")

# Averages
avg_p1 = np.mean([m['p1'] for m in metrics])
avg_sat = np.mean([m['sat'] for m in metrics])
avg_rms = np.mean([m['contrast'] for m in metrics])
avg_shad = np.mean([m['shadow_hue'] for m in metrics])
avg_lit = np.mean([m['lit_hue'] for m in metrics])
avg_ratio = np.mean([m['bg_sharp_ratio'] for m in metrics])
print("=" * 95)
print(f"AVERAGES: P1={avg_p1:.3f}, Sat={avg_sat:.3f}, RMS={avg_rms:.3f}, ShadHue={avg_shad:.1f}deg, LitHue={avg_lit:.1f}deg, SharpRatio={avg_ratio:.3f}")
