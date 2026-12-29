import os
import cv2
import numpy as np
import sys
sys.path.insert(0, os.path.dirname(__file__))
from verify_look_lock import measure_still, TARGETS, circ_mean

STILLS = [
    ("out/stills/frame_0.jpg", "references/frames/short01_0060.jpg", 0),
    ("out/stills/frame_40.jpg", "references/frames/short05_0060.jpg", 40),
    ("out/stills/frame_80.jpg", "references/frames/short10_0060.jpg", 80),
    ("out/stills/frame_120.jpg", "references/frames/short16_0060.jpg", 120),
]

os.makedirs("out/comparisons", exist_ok=True)

# 1. Generate side-by-side comparison images
sbs_images = []
for rendered_path, ref_path, frame_num in STILLS:
    r_img = cv2.imread(rendered_path)
    ref_img = cv2.imread(ref_path)

    # Resize both to standardized height (e.g. 960 for clean side-by-side display)
    target_h = 960
    target_w = int(target_h * 9 / 16) # 540

    r_resized = cv2.resize(r_img, (target_w, target_h), interpolation=cv2.INTER_AREA)
    ref_resized = cv2.resize(ref_img, (target_w, target_h), interpolation=cv2.INTER_AREA)

    # Label overlays
    header_h = 44
    card = np.zeros((target_h + header_h, target_w * 2 + 16, 3), dtype=np.uint8)
    card[:] = [20, 16, 30] # Dark background #1e1014

    # Put labels
    cv2.putText(card, f"Rendered Frame {frame_num} (Animato R3F)", (20, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (230, 230, 230), 2, cv2.LINE_AA)
    cv2.putText(card, f"Reference: {os.path.basename(ref_path)}", (target_w + 32, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (200, 220, 255), 2, cv2.LINE_AA)

    # Place images
    card[header_h:, :target_w] = r_resized
    card[header_h:, target_w + 16:] = ref_resized

    out_sbs_path = f"out/comparisons/sbs_frame_{frame_num}.jpg"
    cv2.imwrite(out_sbs_path, card)
    sbs_images.append(card)
    print(f"Saved side-by-side comparison: {out_sbs_path}")

# Combine into a 2x2 grid contact sheet
row1 = np.hstack([sbs_images[0], sbs_images[1]])
row2 = np.hstack([sbs_images[2], sbs_images[3]])
grid = np.vstack([row1, row2])
cv2.imwrite("out/comparisons/comparison_grid_4x.jpg", grid)
print("Saved 4-frame comparison grid: out/comparisons/comparison_grid_4x.jpg")

# 2. Compute measurements for each frame & overall averages
rendered_results = []
ref_results = []

for rendered_path, ref_path, frame_num in STILLS:
    r_meas = measure_still(rendered_path)
    ref_meas = measure_still(ref_path)
    r_meas["frame"] = frame_num
    ref_meas["frame"] = frame_num
    rendered_results.append(r_meas)
    ref_results.append(ref_meas)

print("\nPer-frame and average measurements ready.")
