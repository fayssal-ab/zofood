"""Upscale an image x4 with an AI super-resolution model (Phips/Upscaler Space).
Usage: python upscale.py <in.png> <out.png> [model]"""
import os, sys, shutil
from gradio_client import Client, handle_file

src, out = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "4xNomosWebPhoto_RealPLKSR"
c = Client("Phips/Upscaler", token=os.environ["HF_TOKEN"], verbose=False)
_, full = c.predict(image=handle_file(src), model_selection=model, api_name="/upscale_image")
shutil.copy(full, out)
from PIL import Image
print("saved", out, Image.open(out).size)
