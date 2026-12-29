import asyncio
import edge_tts
import os

sample_script = """A twelve-year-old boy bet a king he could ride the horse nobody could!
You see, a dealer brings the king a stallion for thirteen talents—an absolute fortune! But the horse is wild!
The king's best horsemen try to climb on... and one by one? They get sent packing!
That's when his son speaks up: "What a horse they're losing... just because nobody knows how to handle him!"
The whole court bursts out laughing!
"Sure, kid," a courtier sneers. "Next thing you know, you'll tame the ocean!"
And the laughing... stops. The whole court... goes dead silent.
His name was Alexander... Alexander the Great!"""

voices = [
    ("en-US-ChristopherNeural", "Christopher"),
    ("en-US-GuyNeural", "Guy"),
    ("en-GB-RyanNeural", "Ryan"),
    ("en-US-BrianMultilingualNeural", "Brian"),
]

async def run_tests():
    os.makedirs("scripts/dramatic_tests", exist_ok=True)
    for vname, vlabel in voices:
        comm = edge_tts.Communicate(sample_script, vname, rate="+5%", pitch="+0Hz")
        out_path = f"scripts/dramatic_tests/{vlabel}.mp3"
        await comm.save(out_path)
        print(f"Generated {vlabel}: {os.path.getsize(out_path)} bytes")

if __name__ == "__main__":
    asyncio.run(run_tests())
