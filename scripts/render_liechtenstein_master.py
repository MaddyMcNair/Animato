import os
import subprocess
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CODE_DIR = os.path.join(ROOT, '.agents', 'skills', 'animated-shorts-kit', 'code')
BRAIN_DIR = r'C:\Users\madha\OneDrive\Documents\PERSONAL PROJECTS\Animato\out'
os.makedirs(BRAIN_DIR, exist_ok=True)

out_code = os.path.join(CODE_DIR, 'out', 'liechtenstein_final.mp4')
out_local = os.path.join(ROOT, 'liechtenstein_final.mp4')
out_out = os.path.join(ROOT, 'out', 'liechtenstein_final.mp4')
out_brain = os.path.join(r'C:\Users\madha\.gemini\antigravity\brain\cfaa3d21-b9e1-4ad5-a3f9-c92ab1b54b40', 'liechtenstein_final.mp4')
os.makedirs(os.path.dirname(out_code), exist_ok=True)
os.makedirs(os.path.dirname(out_out), exist_ok=True)

env = os.environ.copy()
env['VIDEO'] = '09_liechtenstein'
env['REMOTION_LOOK'] = 'full'

cmd = [
    'npx.cmd', 'remotion', 'render',
    'src/index.ts', 'Video',
    out_code,
    '--concurrency=1',
    '--gl=angle',
    '--crf=16',
    '--scale=1.3333333333333333',
    '--image-format=jpeg',
    '--log=info'
]

print(f"=== Rendering Master Video for 09_liechtenstein (2K 1440x2560, Full Look, Concurrency 1) ===")
print(f"Command: {' '.join(cmd)}")

res = subprocess.run(cmd, cwd=CODE_DIR, env=env)
if res.returncode != 0:
    print(f"Render failed with returncode {res.returncode}")
    sys.exit(res.returncode)

print("Render completed! Copying to workspace and artifact directories...")
shutil.copyfile(out_code, out_local)
shutil.copyfile(out_code, out_out)
shutil.copyfile(out_code, out_brain)
print(f"Master video saved at:\n  {out_local}\n  {out_out}\n  {out_brain}")
