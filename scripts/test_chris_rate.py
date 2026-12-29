import asyncio
import edge_tts
import os
import subprocess

async def test():
    text = "If the Sun vanished right now, you'd keep tanning for eight minutes. Imagine you're lying on a beach, and the Sun just disappears. Poof. Gone. And you don't notice."
    for r in ['+25%', '+30%', '+35%']:
        fn = f'scripts/chris_{r}.mp3'
        comm = edge_tts.Communicate(text, 'en-US-ChristopherNeural', rate=r)
        await comm.save(fn)
        probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', fn], capture_output=True, text=True)
        print(f'{r} duration: {probe.stdout.strip()}s')

if __name__ == '__main__':
    asyncio.run(test())
