import glob
from verify_look_lock import measure_still

print("--- Current 5s Hook Stills ---")
for p in sorted(glob.glob("out/pigwar_5s_stills/*.jpg")):
    m = measure_still(p)
    print(f"{m['file']}: ink={m['ink_cov']:.1f}% p1={m['p1_lum']:.3f} sat={m['mean_sat']:.3f} con={m['contrast']:.3f} sh_hue={m['shadow_hue']:.1f} lit_hue={m['lit_hue']:.1f} sharp={m['sharpness_ratio']:.3f}")
