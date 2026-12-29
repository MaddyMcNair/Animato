import sys, os, numpy as np
sys.path.insert(0, 'scripts')
from verify_look_lock import measure_still, TARGETS, circ_mean

stills = [
    ('Frame 0 (Smirk)', 'out/stills/frame_0.jpg', 'short01_0060.jpg'),
    ('Frame 40 (Thinking)', 'out/stills/frame_40.jpg', 'short05_0060.jpg'),
    ('Frame 80 (Shock)', 'out/stills/frame_80.jpg', 'short10_0060.jpg'),
    ('Frame 120 (Smug)', 'out/stills/frame_120.jpg', 'short16_0060.jpg'),
]

print('\n### PER-FRAME MEASUREMENTS TABLE\n')
print('| Frame | Matched Reference | Ink Cov | P1 Lum | Mean Sat | Contrast | Shadow Hue | Lit Hue | BG/Char Sharp |')
print('| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |')

rendered_metrics = []
for label, r_path, ref_name in stills:
    rm = measure_still(r_path)
    rendered_metrics.append(rm)
    cov = f"{rm['ink_cov']:.1f}%"
    p1 = f"{rm['p1_lum']:.3f}"
    sat = f"{rm['mean_sat']:.3f}"
    con = f"{rm['contrast']:.3f}"
    sh_hue = f"{rm['shadow_hue']:.1f}°"
    l_hue = f"{rm['lit_hue']:.1f}°"
    sharp = f"{rm['sharpness_ratio']:.3f}"
    print(f'| {label} | `{ref_name}` | {cov} | {p1} | {sat} | {con} | {sh_hue} | {l_hue} | {sharp} |')

print('\n### OVERALL STYLE TARGET COMPARISON & DIFF TABLE\n')
print('| Style Metric | Reference Target | Target Tolerance (±15%) | Measured Test Shot Avg | Gap % | Status |')
print('| :--- | :---: | :---: | :---: | :---: | :---: |')

avg_m = {
    k: np.mean([r[k] for r in rendered_metrics]) if 'hue' not in k else circ_mean([r[k] for r in rendered_metrics])
    for k in TARGETS.keys()
}

METRIC_NAMES = {
    "ink_cov": "Ink-Edge Coverage",
    "p1_lum": "Darkest 1% Luminance (P1)",
    "mean_sat": "Mean Saturation",
    "contrast": "RMS Contrast",
    "shadow_hue": "Shadow Hue",
    "lit_hue": "Lit Region Hue",
    "sharpness_ratio": "BG / Char Sharpness Ratio"
}

for key in ["ink_cov", "p1_lum", "mean_sat", "contrast", "shadow_hue", "lit_hue", "sharpness_ratio"]:
    target = TARGETS[key]
    meas = avg_m[key]
    name = METRIC_NAMES[key]
    if 'hue' in key:
        diff_deg = abs((meas - target + 180) % 360 - 180)
        gap_pct = (diff_deg / 180.0) * 100.0
        passed = diff_deg <= 15.0
        tol_str = f'{target - 15.0:.1f}° – {target + 15.0:.1f}°'
        target_str = f'{target:.1f}°'
        meas_str = f'{meas:.1f}°'
    elif key == 'ink_cov':
        gap_pct = abs(meas - target) / target * 100.0
        passed = gap_pct <= 15.0
        tol_str = f'{target*0.85:.1f}% – {target*1.15:.1f}%'
        target_str = f'{target:.1f}%'
        meas_str = f'{meas:.1f}%'
    else:
        gap_pct = abs(meas - target) / target * 100.0
        passed = gap_pct <= 15.0
        tol_str = f'{target*0.85:.3f} – {target*1.15:.3f}'
        target_str = f'{target:.3f}'
        meas_str = f'{meas:.3f}'
    status = '✅ PASSED' if passed else '❌ FAILED'
    print(f'| **{name}** | {target_str} | {tol_str} | **{meas_str}** | **{gap_pct:.1f}%** | {status} |')
