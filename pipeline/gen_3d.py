"""Image -> textured 3D model (GLB) with Hunyuan3D-2.1 (Hugging Face Space).
Usage: python gen_3d.py <input.png> <out_dir> [name]"""
import os, sys, shutil
from gradio_client import Client, handle_file

img, out_dir = sys.argv[1], sys.argv[2]
name = sys.argv[3] if len(sys.argv) > 3 else os.path.splitext(os.path.basename(img))[0]
os.makedirs(out_dir, exist_ok=True)
c = Client("tencent/Hunyuan3D-2.1", token=os.environ["HF_TOKEN"], verbose=False)
res = c.predict(image=handle_file(img), steps=30, guidance_scale=5.0, seed=1234,
                octree_resolution=256, check_box_rembg=True, num_chunks=8000,
                randomize_seed=False, api_name="/generation_all")
print("raw result:", [type(r).__name__ for r in res])
for i, r in enumerate(res[:2]):
    p = r.get("value") if isinstance(r, dict) else r
    if p and os.path.exists(p):
        ext = os.path.splitext(p)[1] or ".glb"
        dst = os.path.join(out_dir, f"{name}_{'white' if i == 0 else 'textured'}{ext}")
        shutil.copy(p, dst)
        print("saved", dst, os.path.getsize(dst) // 1024, "KB")
print("stats:", res[3] if len(res) > 3 else None)
