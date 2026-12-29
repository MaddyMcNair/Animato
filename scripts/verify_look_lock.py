import os
import glob
import cv2
import numpy as np
from PIL import Image

TARGETS = {
    "ink_cov": 36.5,
    "p1_lum": 0.081,
    "mean_sat": 0.488,
    "contrast": 0.207,
    "shadow_hue": 298.2,
    "lit_hue": 345.0,
    "sharpness_ratio": 0.30
}

TOLERANCE = 0.15 # 15%

def circ_mean(hues):
    if len(hues) == 0:
        return 0.0
    rads = np.deg2rad(hues)
    sin_sum = np.sum(np.sin(rads))
    cos_sum = np.sum(np.cos(rads))
    ang = np.rad2deg(np.arctan2(sin_sum, cos_sum))
    return float((ang + 360) % 360)

def measure_still(file_path):
    img_bgr = cv2.imread(file_path)
    if img_bgr is None:
        raise FileNotFoundError(f"Cannot load {file_path}")
    h, w, _ = img_bgr.shape
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0

    lum = 0.2126 * img_rgb[:, :, 0] + 0.7152 * img_rgb[:, :, 1] + 0.0722 * img_rgb[:, :, 2]
    p1_lum = float(np.percentile(lum, 1))

    hsv = cv2.cvtColor((img_rgb * 255).astype(np.uint8), cv2.COLOR_RGB2HSV)
    sat = hsv[:, :, 1].astype(np.float32) / 255.0
    mean_sat = float(np.mean(sat))
    contrast = float(np.std(lum))

    med_lum = np.median(lum)
    shadow_mask = lum < med_lum
    lit_mask = lum >= med_lum
    hues_deg = hsv[:, :, 0].astype(np.float32) * 2.0

    shadow_hue = circ_mean(hues_deg[shadow_mask])
    lit_hue = circ_mean(hues_deg[lit_mask])

    gray = (lum * 255).astype(np.uint8)
    edges = cv2.Canny(gray, 60, 150)
    ink_mask = (lum < 0.14).astype(np.uint8)
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
    ink_dilated = cv2.dilate(ink_mask, kernel)

    edge_total = np.sum(edges > 0)
    edge_ink_overlap = np.sum((edges > 0) & (ink_dilated > 0))
    ink_cov = float((edge_ink_overlap / edge_total * 100.0)) if edge_total > 0 else 0.0

    char_patch = gray[int(0.25 * h):int(0.75 * h), int(0.25 * w):int(0.75 * w)]
    bg_patch1 = gray[int(0.05 * h):int(0.30 * h), int(0.05 * w):int(0.30 * w)]
    bg_patch2 = gray[int(0.05 * h):int(0.30 * h), int(0.70 * w):int(0.95 * w)]
    
    char_sharpness = float(cv2.Laplacian(char_patch, cv2.CV_64F).var())
    bg_sharpness = float(0.5 * (cv2.Laplacian(bg_patch1, cv2.CV_64F).var() + cv2.Laplacian(bg_patch2, cv2.CV_64F).var()))
    sharpness_ratio = (bg_sharpness / char_sharpness) if char_sharpness > 0 else 1.0

    return {
        "file": os.path.basename(file_path),
        "ink_cov": ink_cov,
        "p1_lum": p1_lum,
        "mean_sat": mean_sat,
        "contrast": contrast,
        "shadow_hue": shadow_hue,
        "lit_hue": lit_hue,
        "sharpness_ratio": sharpness_ratio
    }

def evaluate_stills(stills_paths):
    results = [measure_still(p) for p in stills_paths]
    
    avg_measured = {
        k: np.mean([r[k] for r in results]) if "hue" not in k else circ_mean([r[k] for r in results])
        for k in TARGETS.keys()
    }

    print("\n======================= LOOK-LOCK EVALUATION =======================")
    print(f"{'Metric':<20} | {'Ref Target':<12} | {'Measured Avg':<12} | {'Diff %':<10} | {'Within ±15%?':<12}")
    print("-" * 75)

    all_passed = True
    for key, target_val in TARGETS.items():
        meas_val = avg_measured[key]
        if "hue" in key:
            diff_deg = abs((meas_val - target_val + 180) % 360 - 180)
            diff_pct = (diff_deg / 180.0) * 100.0
            passed = diff_deg <= 15.0 # within 15 degrees
        else:
            diff_pct = abs(meas_val - target_val) / target_val * 100.0
            passed = diff_pct <= 15.0
        
        status = "PASSED (OK)" if passed else "FAILED"
        if not passed:
            all_passed = False
        print(f"{key:<20} | {target_val:<12.3f} | {meas_val:<12.3f} | {diff_pct:<9.1f}% | {status:<12}")

    print("-" * 75)
    print(f"Overall Result: {'ALL METRICS WITHIN 15% TOLERANCE' if all_passed else 'TUNING REQUIRED'}\n")
    return all_passed, results, avg_measured

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        stills = []
        for arg in sys.argv[1:]:
            stills.extend(glob.glob(arg))
        stills = sorted(stills)
    else:
        stills = sorted(glob.glob("out/pigwar_stills/*.jpg"))
        if not stills:
            stills = sorted(glob.glob("out/stills/frame_*.jpg"))
    if not stills:
        print("No stills found to evaluate.")
    else:
        evaluate_stills(stills)
