import asyncio
import edge_tts
import json
import subprocess

async def test():
    text = "Britain's most powerful men soaked their curtains in chemicals to survive a river."
    words = len(text.split())
    for rate in ['+15%', '+25%', '+35%', '+40%', '+45%']:
        c = edge_tts.Communicate(text, 'en-GB-RyanNeural', rate=rate)
        await c.save('test.mp3')
        probe = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', 'test.mp3'])
        dur = float(json.loads(probe)['format']['duration'])
        wps = words / dur
        print(f"rate={rate}: dur={dur:.2f}s, words/sec={wps:.2f}")

asyncio.run(test())
