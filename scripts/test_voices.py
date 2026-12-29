import asyncio
import edge_tts
import os

test_voices = [
    ("en-US-ChristopherNeural", "Christopher"),
    ("en-US-GuyNeural", "Guy"),
    ("en-US-EricNeural", "Eric"),
    ("en-GB-RyanNeural", "Ryan"),
    ("en-US-BrianMultilingualNeural", "Brian"),
    ("en-US-AndrewMultilingualNeural", "Andrew"),
]

text = "A twelve-year-old bet a king he could ride the horse nobody could. But the horse is wild!"

async def test_all():
    os.makedirs("scripts/voice_tests", exist_ok=True)
    for vname, label in test_voices:
        out_f = f"scripts/voice_tests/{label}.mp3"
        comm = edge_tts.Communicate(text, vname, rate="+15%")
        await comm.save(out_f)
        print(f"Generated {label}.mp3 with size {os.path.getsize(out_f)}")

if __name__ == "__main__":
    asyncio.run(test_all())
