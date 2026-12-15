"""Download each image in images.json and write 640/1200/1920px JPEGs to dist/img/<name>-<w>.jpg."""
import io, json, os, sys, urllib.request
from PIL import Image

out = sys.argv[1] if len(sys.argv) > 1 else "dist/img"
os.makedirs(out, exist_ok=True)
for name, url in json.load(open("images.json")).items():
    data = urllib.request.urlopen(url, timeout=60).read()
    im = Image.open(io.BytesIO(data)).convert("RGB")
    for w in (640, 1200, 1920):
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(f"{out}/{name}-{w}.jpg", quality=80, progressive=True)
    print(name, im.size)
