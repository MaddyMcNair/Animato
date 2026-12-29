import asyncio
import edge_tts

async def test():
    c = edge_tts.Communicate("Hello world test", "en-US-GuyNeural")
    types = set()
    async for ch in c.stream():
        types.add(ch["type"])
    print("Chunk types:", types)

asyncio.run(test())
