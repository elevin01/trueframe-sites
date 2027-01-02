"""Write 640/1200/1920px JPEGs of each photo to <out>/<name>-<w>.jpg.

    python scripts/fetch_images.py dist/img                       the demo photos in images.json
    python scripts/fetch_images.py build/smith/img build/smith.images.json   one client's photos
    python scripts/fetch_images.py --previews                     every client preview built by build.mjs

A photo is a URL or a file in the repository. Phone photos keep their rotation, and lose their location data.
"""
import io, json, os, sys, urllib.request
from PIL import Image, ImageCms, ImageOps

try:  # iPhone photos. Only needed when a client sends HEIC files.
    import pillow_heif
    pillow_heif.register_heif_opener()
except ImportError:
    pass


def load(source):
    if source.startswith("https://"):
        source = io.BytesIO(urllib.request.urlopen(source, timeout=60).read())
    im = ImageOps.exif_transpose(Image.open(source))
    profile = im.info.get("icc_profile")
    im = im.convert("RGB")
    if profile:
        try:
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(profile)), ImageCms.createProfile("sRGB"))
        except ImageCms.PyCMSError:
            pass  # a profile for another color mode; the plain conversion above is close enough
    return im


def write(photos, out):
    os.makedirs(out, exist_ok=True)
    for name, source in photos.items():
        im = load(source)
        for w in (640, 1200, 1920):
            tw = min(w, im.width)  # never enlarge a small photo
            im.resize((tw, round(im.height * tw / im.width)), Image.LANCZOS).save(
                f"{out}/{name}-{w}.jpg", quality=80, progressive=True, icc_profile=None)
        print(name, im.size, "(small, may look soft)" if im.width < 1200 else "")


if sys.argv[1:] == ["--previews"]:
    if os.path.exists("build/preview-images.json"):
        for out, photos in json.load(open("build/preview-images.json")).items():
            write(photos, f"dist/{out}")
else:
    write(json.load(open(sys.argv[2] if len(sys.argv) > 2 else "images.json")), sys.argv[1] if len(sys.argv) > 1 else "dist/img")
