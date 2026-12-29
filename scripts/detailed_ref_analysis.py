import os
import glob
import cv2
import numpy as np

REF_DIR = 'ref'
png_files = sorted(glob.glob(os.path.join(REF_DIR, '*.png')))
valid_files = [f for f in png_files if os.path.getsize(f) > 50000]

print(f"Analyzing {len(valid_files)} valid frames in {REF_DIR}...")

results = []

for fpath in valid_files:
    fname = os.path.basename(fpath)
    bgr = cv2.imread(fpath)
    if bgr is None:
        continue
    h, w, _ = bgr.shape
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    lum = gray.astype(np.float32) / 255.0
    sat = hsv[:, :, 1].astype(np.float32) / 255.0
    hue = hsv[:, :, 0].astype(np.float32) * 2.0  # 0..360
    
    # 1. Lighting metrics
    p1 = float(np.percentile(lum, 1))
    p10 = float(np.percentile(lum, 10))
    p50 = float(np.percentile(lum, 50))
    p90 = float(np.percentile(lum, 90))
    p99 = float(np.percentile(lum, 99))
    contrast = float(np.std(lum))
    
    # 2. Color metrics
    mean_sat = float(np.mean(sat))
    sat_p50 = float(np.percentile(sat, 50))
    
    # Shadow hue vs Lit hue
    dark_mask = lum < 0.25
    lit_mask = lum > 0.65
    shad_hue = float(np.median(hue[dark_mask])) if np.sum(dark_mask) > 100 else 0.0
    lit_hue = float(np.median(hue[lit_mask])) if np.sum(lit_mask) > 100 else 0.0
    
    # 3. Sharpness & DOF
    # Character area (middle 40% horizontal, 30% to 75% vertical)
    char_crop = gray[int(h*0.3):int(h*0.75), int(w*0.3):int(w*0.7)]
    char_lap = float(cv2.Laplacian(char_crop, cv2.CV_64F).var())
    
    # BG area (top 30%)
    bg_crop = gray[int(h*0.05):int(h*0.35), int(w*0.1):int(w*0.9)]
    bg_lap = float(cv2.Laplacian(bg_crop, cv2.CV_64F).var())
    sharpness_ratio = bg_lap / max(1.0, char_lap)
    
    # 4. Character Framing (Height estimation via dark ink contour clustering)
    # Edge map
    edges = cv2.Canny(gray, 50, 150)
    # Find bounding box of major character contours in center
    contours, _ = cv2.findContours(edges[int(h*0.2):int(h*0.85), int(w*0.15):int(w*0.85)], cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    max_h = 0
    if contours:
        for c in contours:
            _, _, _, ch = cv2.boundingRect(c)
            if ch > max_h:
                max_h = ch
    char_h_pct = (max_h / h) * 100.0
    
    results.append({
        'fname': fname,
        'p1': p1, 'p10': p10, 'p50': p50, 'p90': p90, 'p99': p99, 'contrast': contrast,
        'mean_sat': mean_sat, 'sat_p50': sat_p50, 'shad_hue': shad_hue, 'lit_hue': lit_hue,
        'char_lap': char_lap, 'bg_lap': bg_lap, 'sharpness_ratio': sharpness_ratio,
        'char_h_pct': char_h_pct
    })

# Compute aggregate stats
keys = ['p1', 'p10', 'p50', 'p90', 'p99', 'contrast', 'mean_sat', 'sat_p50', 'shad_hue', 'lit_hue', 'sharpness_ratio', 'char_h_pct']
summary = {}
for k in keys:
    vals = [r[k] for r in results]
    summary[k] = (float(np.mean(vals)), float(np.median(vals)), float(np.min(vals)), float(np.max(vals)))

print("\n--- SUMMARY OF MEASUREMENTS (Across all ref images) ---")
for k, (mean, med, mi, ma) in summary.items():
    print(f"{k:<18}: Mean={mean:.3f}, Median={med:.3f}, Min={mi:.3f}, Max={ma:.3f}")

# Write detailed breakdown report
with open('references_measurements.txt', 'w') as out:
    out.write("Summary Measurements:\n")
    for k, (mean, med, mi, ma) in summary.items():
        out.write(f"{k}: Mean={mean:.3f}, Median={med:.3f}, Min={mi:.3f}, Max={ma:.3f}\n")
