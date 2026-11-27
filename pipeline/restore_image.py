"""Recreate a low-res product photo (cropped from the menu) as a clean high-quality
studio shot, keeping the same food, with FLUX.1 Kontext (Hugging Face Space).
Usage: python restore_image.py <in.png> <out.png> "<what the food is>" [seed]"""
import os, sys, shutil
from gradio_client import Client, handle_file

src, out, what = sys.argv[1], sys.argv[2], sys.argv[3]
seed = int(sys.argv[4]) if len(sys.argv) > 4 else 42
prompt = (f"Recreate this exact {what} as an ultra-sharp, highly detailed, high-resolution professional commercial food photograph, crisp textures, appetizing, shot on a DSLR with a macro lens. "
          "Keep the exact same shape, grill pattern, colors and filling. "
          "Place it alone on a pure white background, centered, soft studio lighting, "
          "remove all text, decorations and other objects.")
c = Client("black-forest-labs/FLUX.1-Kontext-Dev", token=os.environ["HF_TOKEN"], verbose=False)
res, used = c.predict(input_image=handle_file(src), prompt=prompt, seed=seed,
                      randomize_seed=False, guidance_scale=2.5, steps=40, api_name="/infer")
from PIL import Image
Image.open(res["path"] if isinstance(res, dict) else res).convert("RGB").save(out, "PNG")
print("saved", out)
