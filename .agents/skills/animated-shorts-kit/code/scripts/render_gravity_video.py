import os
import subprocess
import shutil

kit_code_dir = os.path.abspath(r'c:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\.agents\skills\animated-shorts-kit\code')
brain_dir = os.path.abspath(r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40')
out_mp4 = os.path.join(kit_code_dir, 'out', 'preview_full.mp4')
os.makedirs(os.path.dirname(out_mp4), exist_ok=True)

env = os.environ.copy()
env['VIDEO'] = '08_gravity'
env['REMOTION_LOOK'] = 'full'

cmd = 'npx remotion render src/index.ts Preview out/preview_full.mp4 --concurrency=1 --gl=angle'
print(f'Starting Remotion render for 08_gravity Preview (Full Look)...')
res = subprocess.run(cmd, cwd=kit_code_dir, shell=True, env=env)

if res.returncode != 0:
    print(f'Render failed with exit code {res.returncode}')
    exit(res.returncode)

print(f'Render succeeded! Output: {out_mp4}')
brain_target = os.path.join(brain_dir, 'gravity_preview_full.mp4')
shutil.copyfile(out_mp4, brain_target)
print(f'Copied to artifact: {brain_target}')
