"""Recreate a menu product photo as a 4K studio shot with Gemini 3 Pro Image.
Usage: python gemini_image.py <in.png> <out.png> "<prompt>" [size]"""
import os, sys, io
from google import genai
from google.genai import types
from PIL import Image

src, out, prompt = sys.argv[1], sys.argv[2], sys.argv[3]
size = sys.argv[4] if len(sys.argv) > 4 else "4K"
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
resp = client.models.generate_content(
    model="gemini-3-pro-image",
    contents=[Image.open(src), prompt],
    config=types.GenerateContentConfig(
        response_modalities=["IMAGE"],
        image_config=types.ImageConfig(aspect_ratio="1:1", image_size=size),
    ),
)
for part in resp.candidates[0].content.parts:
    if part.inline_data:
        img = Image.open(io.BytesIO(part.inline_data.data)).convert("RGB")
        img.save(out, "PNG")
        print("saved", out, img.size)
        break
else:
    print("no image returned:", resp.text)
