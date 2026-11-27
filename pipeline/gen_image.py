"""Generate a product photo with FLUX.1-schnell (Hugging Face Space).
Usage: python gen_image.py <out.png> "<prompt>" [seed]"""
import os, sys, shutil
from gradio_client import Client

out, prompt = sys.argv[1], sys.argv[2]
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 42
c = Client("black-forest-labs/FLUX.1-schnell", token=os.environ["HF_TOKEN"])
res, used_seed = c.predict(prompt=prompt, seed=seed, randomize_seed=False,
                           width=1024, height=1024, num_inference_steps=4, api_name="/infer")
path = res["path"] if isinstance(res, dict) else res
shutil.copy(path, out)
print("saved", out, "seed", used_seed)
