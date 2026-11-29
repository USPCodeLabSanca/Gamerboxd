"""Resize and compress preset PNGs in place, preserving all stored profile URLs.

Run from any directory: python frontend/scripts/optimize_presets.py
Requires Pillow. Use --dry-run to preview without writing.
"""
import argparse
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "public" / "presets"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    before = after = 0
    for folder, size in (("avatares", (256, 256)), ("banners", (1440, 720))):
        for path in sorted((ROOT / folder).glob("*.png")):
            original = path.stat().st_size
            with Image.open(path) as source:
                image = source.convert("RGBA" if "A" in source.getbands() else "RGB")
                image.thumbnail(size, Image.Resampling.LANCZOS)
                output = BytesIO()
                image.save(output, format="PNG", optimize=True)
                data = output.getvalue()
            final = min(original, len(data))
            if not args.dry_run and len(data) < original:
                temporary = path.with_suffix(".tmp")
                temporary.write_bytes(data)
                temporary.replace(path)
            before += original
            after += final
            print(f"{folder}/{path.name}: {original / 1024:.0f} -> {final / 1024:.0f} KiB")
    print(f"Total: {before / 1024**2:.2f} -> {after / 1024**2:.2f} MiB")


if __name__ == "__main__":
    main()
