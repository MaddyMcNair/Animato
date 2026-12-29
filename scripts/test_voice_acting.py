import asyncio
import edge_tts
import os

test_clips = [
    # Young Alexander speaking up with youthful defiance
    ("en-US-ChristopherNeural", "What a horse they're losing... just because nobody knows how to handle him!", "+10%", "+4Hz", "alexander_chris"),
    ("en-US-SteffanNeural", "What a horse they're losing! Just because nobody knows how to handle him!", "+8%", "+3Hz", "alexander_steffan"),
    ("en-US-GuyNeural", "What a horse they're losing! Just because nobody knows how to handle him!", "+10%", "+4Hz", "alexander_guy"),
    
    # Haughty sarcastic courtier
    ("en-GB-RyanNeural", "Sure, kid! Next thing you know... you'll tame the ocean!", "+12%", "-1Hz", "courtier_ryan"),
    ("en-US-ChristopherNeural", "Sure, kid... Next, you'll tame the ocean!", "+5%", "-3Hz", "courtier_chris"),

    # Stunned hush
    ("en-US-ChristopherNeural", "And the laughing... stops. The entire court... goes dead silent.", "-5%", "-2Hz", "silence_chris"),
    
    # Heroic reveal
    ("en-US-ChristopherNeural", "His name was Alexander... Alexander the Great!", "+0%", "-1Hz", "reveal_chris"),
]

async def main():
    os.makedirs("scripts/acting_tests", exist_ok=True)
    for vname, text, rate, pitch, label in test_clips:
        comm = edge_tts.Communicate(text, vname, rate=rate, pitch=pitch)
        out_f = f"scripts/acting_tests/{label}.mp3"
        await comm.save(out_f)
        print(f"Generated {label}: {os.path.getsize(out_f)} bytes")

if __name__ == "__main__":
    asyncio.run(main())
