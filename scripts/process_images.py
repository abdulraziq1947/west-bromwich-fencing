"""Convert images to WebP and add West Bromwich geotags."""
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    import subprocess
    subprocess.check_call(["pip", "install", "Pillow", "-q"])
    from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "images"

# 141 Greswold St, West Bromwich
LAT = 52.5289788
LON = -2.0060809

AREA_COORDS = {
    "west-bromwich": (52.5190, -1.9950),
    "great-barr": (52.5500, -1.9300),
    "handsworth": (52.5050, -1.9400),
    "smethwick": (52.4920, -1.9670),
    "oldbury": (52.5040, -2.0150),
    "wednesbury": (52.5520, -2.0200),
    "tipton": (52.5060, -2.0660),
    "blackheath": (52.4780, -2.0380),
    "perry-barr": (52.5240, -1.9020),
    "bearwood": (52.4780, -1.9700),
    "birmingham": (52.4862, -1.8904),
    "walsall": (52.5860, -1.9820),
    "dudley": (52.5124, -2.0887),
    "wolverhampton": (52.5860, -2.1280),
    "sutton-coldfield": (52.5700, -1.8220),
    "erdington": (52.5280, -1.8380),
    "aston": (52.5040, -1.8850),
    "quinton": (52.4600, -2.0000),
    "harborne": (52.4600, -1.9500),
    "darlaston": (52.5710, -2.0370),
    "bilston": (52.5660, -2.0730),
    "willenhall": (52.5850, -2.0590),
    "halesowen": (52.4510, -2.0510),
    "stourbridge": (52.4570, -2.1480),
    "rowley": (52.4880, -2.0530),
    "hamstead": (52.5400, -1.9200),
    "default": (LAT, LON),
}


def get_coords(filename: str) -> tuple[float, float]:
    name = filename.lower()
    for area, coords in AREA_COORDS.items():
        if area in name:
            return coords
    return AREA_COORDS["default"]


def convert_to_webp(src: Path, dest: Path, quality: int = 82, max_width: int = 1200) -> None:
    img = Image.open(src)
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    if img.width > max_width:
        ratio = max_width / img.width
        img = img.resize((max_width, int(img.height * ratio)), Image.Resampling.LANCZOS)
    img.save(dest, "WEBP", quality=quality, method=6)
    print(f"Converted {src.name} -> {dest.name} ({img.size[0]}x{img.size[1]})")


def make_transparent_webp(src: Path, dest: Path, max_size: tuple[int, int], threshold: int = 235) -> None:
    img = Image.open(src).convert("RGBA")
    pixels = img.load()
    width, height = img.size
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if r >= threshold and g >= threshold and b >= threshold:
                pixels[x, y] = (r, g, b, 0)
    img.thumbnail(max_size, Image.Resampling.LANCZOS)
    img.save(dest, "WEBP", quality=92, method=6)
    print(f"Created transparent image: {dest.name} ({img.size[0]}x{img.size[1]})")


def make_favicon(src: Path, dest: Path, size: int = 64, threshold: int = 235) -> None:
    img = Image.open(src).convert("RGBA")
    pixels = img.load()
    width, height = img.size
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if r >= threshold and g >= threshold and b >= threshold:
                pixels[x, y] = (r, g, b, 0)
    img.thumbnail((size - 8, size - 8), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x = (size - img.width) // 2
    y = (size - img.height) // 2
    canvas.paste(img, (x, y), img)
    canvas.save(dest, "WEBP", quality=92, method=6)
    print(f"Created transparent favicon: {dest.name} ({size}x{size})")


def process_images() -> None:
    IMG_DIR.mkdir(parents=True, exist_ok=True)

    logo_png = IMG_DIR / "logo.png"
    logo_webp = IMG_DIR / "logo.webp"
    logo_footer = IMG_DIR / "logo-footer.webp"
    if logo_png.exists():
        make_transparent_webp(logo_png, logo_webp, (512, 160))
        make_transparent_webp(logo_png, logo_footer, (320, 120))

    favicon_png = IMG_DIR / "favicon.png"
    favicon_webp = IMG_DIR / "favicon.webp"
    favicon_src = favicon_png if favicon_png.exists() else logo_png
    if favicon_src.exists():
        make_favicon(favicon_src, favicon_webp)

    for src in list(IMG_DIR.iterdir()):
        if src.suffix.lower() in (".png", ".jpg", ".jpeg") and src.stem not in {"logo", "favicon"}:
            dest = src.with_suffix(".webp")
            if not dest.exists() or src.stat().st_mtime > dest.stat().st_mtime:
                convert_to_webp(src, dest)
        elif src.suffix.lower() in (".png", ".jpg", ".jpeg") and src.stem in {"logo", "favicon"}:
            continue

    skip = {"logo.webp", "logo-footer.webp", "favicon.webp"}
    for webp in IMG_DIR.glob("*.webp"):
        if webp.name in skip:
            continue
        img = Image.open(webp)
        if img.width > 1200:
            ratio = 1200 / img.width
            resized = img.resize((1200, int(img.height * ratio)), Image.Resampling.LANCZOS)
            exif = img.info.get("exif")
            resized.save(webp, "WEBP", quality=82, method=6, exif=exif if exif else b"")
            print(f"Resized {webp.name} -> {resized.size[0]}x{resized.size[1]}")

    try:
        import piexif

        def to_dms(dec: float) -> tuple:
            dec = abs(dec)
            d = int(dec)
            m = int((dec - d) * 60)
            s = (dec - d - m / 60) * 3600
            return ((d, 1), (m, 1), (int(s * 100), 100))

        for webp in IMG_DIR.glob("*.webp"):
            if webp.name in {"logo.webp", "logo-footer.webp", "favicon.webp"}:
                continue
            lat, lon = get_coords(webp.name)
            exif_dict = {
                "GPS": {
                    piexif.GPSIFD.GPSLatitudeRef: b"N" if lat >= 0 else b"S",
                    piexif.GPSIFD.GPSLatitude: to_dms(lat),
                    piexif.GPSIFD.GPSLongitudeRef: b"W" if lon < 0 else b"E",
                    piexif.GPSIFD.GPSLongitude: to_dms(abs(lon)),
                }
            }
            exif_bytes = piexif.dump(exif_dict)
            img = Image.open(webp)
            img.save(webp, "WEBP", quality=82, exif=exif_bytes)
            print(f"Geotagged {webp.name} ({lat}, {lon})")
    except ImportError:
        print("piexif not installed — skipping EXIF geotagging (images still converted)")


if __name__ == "__main__":
    process_images()
