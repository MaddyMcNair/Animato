import asyncio
import edge_tts
import os

async def test():
    text = "If the Sun vanished right now, you'd keep tanning for eight minutes. Imagine you're lying on a beach, and the Sun just disappears. Poof. Gone. And you don't notice."
    for v in ['en-US-ChristopherNeural', 'en-GB-RyanNeural', 'en-US-GuyNeural']:
        comm = edge_tts.Communicate(text, v, rate='+18%')
        out_f = f'scripts/compare_{v}.mp3'
        await comm.save(out_f)
        print(f'{v} generated, size: {os.path.getsize(out_f)}')

if __name__ == '__main__':
    asyncio.run(test())
