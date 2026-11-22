import asyncio
import edge_tts
import json
import os

test_text = "Wait, you're telling me he didn't just miss? He literally sliced off his assistant's fingers, cut a spectator's coat, and the spectator dropped DEAD of fright! And both of them? Dead from infection."

voices = [
    ("en-US-GuyNeural", "Guy"),
    ("en-US-AndrewNeural", "Andrew"),
    ("en-US-BrianNeural", "Brian"),
    ("en-US-ChristopherNeural", "Christopher"),
    ("en-US-EricNeural", "Eric"),
]

async def run_tests():
    os.makedirs("test_voices", exist_ok=True)
    for v_name, label in voices:
        out_mp3 = f"test_voices/{label}.mp3"
        comm = edge_tts.Communicate(test_text, v_name, rate="+5%", pitch="+0Hz")
        await comm.save(out_mp3)
        print(f"Generated {out_mp3} with {v_name}")

if __name__ == "__main__":
    asyncio.run(run_tests())
