import asyncio
import edge_tts
import os

# Test SSML with express-as and prosody
ssml_text = """<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="en-US">
<voice name="en-US-GuyNeural">
    <mstts:express-as style="excited">
        A twelve-year-old bet a king he could ride the horse nobody could!
    </mstts:express-as>
</voice>
</speak>"""

async def test_ssml():
    comm = edge_tts.Communicate(ssml_text)
    # wait, edge_tts Communicate accepts ssml? Let's check!
    # In edge_tts, communicate takes text, but let's see how Communicate handles SSML or custom prosody
