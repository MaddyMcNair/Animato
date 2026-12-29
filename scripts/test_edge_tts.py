import asyncio
import edge_tts

async def test():
    text = "Britain's most powerful men soaked their curtains in chemicals to survive a river."
    comm = edge_tts.Communicate(text, "en-GB-RyanNeural", rate="+6%")
    words = []
    with open("test_voice.mp3", "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append(chunk)
    print("Success! Audio written. Words count:", len(words))
    if words:
        print("First word:", words[0])

asyncio.run(test())
