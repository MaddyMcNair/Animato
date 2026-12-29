import asyncio
import edge_tts
import os

async def main():
    voices = await edge_tts.list_voices()
    en_voices = [v for v in voices if v["ShortName"].startswith("en-")]
    for v in en_voices:
        print(f"{v['ShortName']} | {v['Gender']} | {v.get('FriendlyName', '')}")

if __name__ == "__main__":
    asyncio.run(main())
