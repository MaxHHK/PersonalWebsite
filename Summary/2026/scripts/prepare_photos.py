#!/usr/bin/env python3
"""Create sequential, colour-managed, metadata-clean JPEG/WebP web photographs.

Originals are never changed. Edit pictures/catalog.json for order and captions.
Run: python scripts/prepare_photos.py [--force] [--check]
"""
import argparse
import hashlib
import io
import json
import re
import tempfile
from pathlib import Path

from PIL import Image, ImageCms, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()
ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'pictures'
OUTPUT = SOURCE / 'web'
CATALOG = SOURCE / 'catalog.json'
MODULE = ROOT / 'photo-collection.js'
CACHE = OUTPUT / '.processing-cache.json'
EXTENSIONS = {'.jpg', '.jpeg', '.png', '.heic', '.heif', '.dng'}
SIZES = (640, 1280, 2400)
RECIPE = 'srgb-oriented-metadata-clean-v2-no-upscale-jpeg86-webp82'
SRGB = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB'))
SRGB_BYTES = SRGB.tobytes()


def read_json(path, default):
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else default


def write_text(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=path.parent, delete=False) as temp:
        temp.write(text)
        temporary = Path(temp.name)
    temporary.replace(path)


def write_json(path, value):
    write_text(path, json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def discover(include_new=True):
    """Append newly supplied sources; existing IDs and manual order remain stable."""
    entries = read_json(CATALOG, [])
    known = {entry['source'] for entry in entries}
    last_id = max((int(e['id'].split('-')[-1]) for e in entries), default=0)
    for source in (sorted(SOURCE.iterdir(), key=lambda p: p.name.casefold()) if include_new else []):
        if source.is_file() and source.suffix.lower() in EXTENSIONS and source.name not in known:
            last_id += 1
            entries.append({'id': f'photo-{last_id:03d}', 'source': source.name, 'title': ''})
    ids = [entry['id'] for entry in entries]
    if len(ids) != len(set(ids)):
        raise ValueError('Duplicate photo IDs in catalog.json')
    if len({entry['source'] for entry in entries}) != len(entries):
        raise ValueError('Duplicate sources in catalog.json')
    for entry in entries:
        if not re.fullmatch(r'photo-\d{3,}', entry['id']):
            raise ValueError(f"Invalid sequential ID: {entry['id']}")
        if Path(entry['source']).name != entry['source']:
            raise ValueError('Sources must be filenames directly inside pictures/')
    write_json(CATALOG, entries)
    return entries


def load_srgb(source):
    if source.suffix.lower() == '.dng':
        import rawpy
        with rawpy.imread(str(source)) as raw:
            # LibRaw applies the camera's orientation and develops genuine RAW pixels.
            pixels = raw.postprocess(use_camera_wb=True, output_color=rawpy.ColorSpace.sRGB, output_bps=8)
        return Image.fromarray(pixels)
    with Image.open(source) as original:
        original.load()
        image = ImageOps.exif_transpose(original)
        profile = image.info.get('icc_profile')
        if profile:
            image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(profile)), SRGB, outputMode='RGB')
        elif image.mode in ('RGBA', 'LA'):
            background = Image.new('RGB', image.size, 'white')
            background.paste(image, mask=image.getchannel('A'))
            image = background
        else:
            image = image.convert('RGB')
        return image.copy()


def verify(records):
    """Check all browser renditions, including privacy and orientation invariants."""
    for entry in records:
        for variant in entry['variants']:
            for format_name in ('jpeg', 'webp'):
                path = ROOT / variant[format_name]
                with Image.open(path) as image:
                    image.load()
                    assert image.size == (variant['width'], variant['height']), path
                    assert max(image.size) <= variant['longEdge'], path
                    assert not image.getexif(), f'EXIF remains in {path}'
                    assert not any(image.info.get(k) for k in ('exif', 'xmp', 'XML:com.adobe.xmp', 'photoshop', 'comment')), path
                    profile = ImageCms.ImageCmsProfile(io.BytesIO(image.info['icc_profile']))
                    assert 'sRGB' in ImageCms.getProfileDescription(profile), path
                    assert image.mode == 'RGB', path
    print(f'Checked {len(records)} photographs: dimensions, RGB, sRGB, and metadata removal.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--force', action='store_true', help='Rebuild every rendition')
    parser.add_argument('--check', action='store_true', help='Verify every generated rendition after processing')
    parser.add_argument('--catalog-only', action='store_true', help='Update titles and order from existing renditions, without originals or new-file discovery')
    args = parser.parse_args()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    entries = discover(include_new=not args.catalog_only)
    cache = read_json(CACHE, {})
    existing = {r['id']: r for r in read_json(OUTPUT / 'manifest.json', [])}
    records = []
    for entry in entries:
        source = SOURCE / entry['source']
        previous = cache.get(entry['id'], {})
        if args.catalog_only:
            variants = existing.get(entry['id'], {}).get('variants', [])
            valid = len(variants) == len(SIZES) and all((ROOT / v[k]).is_file() for v in variants for k in ('jpeg', 'webp'))
            if not valid:
                raise FileNotFoundError(f"Prepared renditions are missing for {entry['id']}; rebuild from the original.")
        else:
            if not source.is_file():
                raise FileNotFoundError(f'Original is missing: {source}')
            digest = hashlib.sha256(source.read_bytes()).hexdigest()
            valid = previous.get('digest') == digest and previous.get('recipe') == RECIPE
            variants = previous.get('variants', [])
            valid = valid and len(variants) == len(SIZES) and all((ROOT / v[k]).is_file() for v in variants for k in ('jpeg', 'webp'))
        if not args.catalog_only and (args.force or not valid):
            image = load_srgb(source)
            variants = []
            for edge in SIZES:
                scaled = image.copy()
                scaled.thumbnail((edge, edge), Image.Resampling.LANCZOS)
                # A new pixel buffer deliberately drops EXIF, XMP, IPTC, GPS, and comments.
                clean = Image.new('RGB', scaled.size)
                clean.paste(scaled)
                jpeg = OUTPUT / f"{entry['id']}-{edge}.jpg"
                webp = OUTPUT / f"{entry['id']}-{edge}.webp"
                for path, fmt, options in (
                    (jpeg, 'JPEG', dict(quality=86, optimize=True, progressive=True, subsampling=2)),
                    (webp, 'WEBP', dict(quality=82, method=5)),
                ):
                    with tempfile.NamedTemporaryFile(dir=OUTPUT, suffix=path.suffix, delete=False) as temp:
                        temporary = Path(temp.name)
                    clean.save(temporary, format=fmt, icc_profile=SRGB_BYTES, **options)
                    temporary.replace(path)
                variants.append({'longEdge': edge, 'width': clean.width, 'height': clean.height,
                                 'jpeg': jpeg.relative_to(ROOT).as_posix(), 'webp': webp.relative_to(ROOT).as_posix(),
                                 'jpegBytes': jpeg.stat().st_size, 'webpBytes': webp.stat().st_size})
            cache[entry['id']] = {'digest': digest, 'recipe': RECIPE, 'variants': variants}
            write_json(CACHE, cache)
            print(f"Prepared {entry['id']} ({image.width} × {image.height})", flush=True)
        else:
            print(f"Unchanged {entry['id']}", flush=True)
        title = entry.get('title', '').strip() or entry['id']
        display = variants[1]
        records.append({'id': entry['id'], 'title': title, 'alt': title,
                        'src': display['webp'], 'fallback': display['jpeg'], 'width': display['width'], 'height': display['height'],
                        'variants': variants})
    # Only safe presentation metadata reaches the browser; no source EXIF is published.
    write_json(OUTPUT / 'manifest.json', records)
    write_text(MODULE, '// Generated by scripts/prepare_photos.py; edit pictures/catalog.json instead.\n'
               + 'export const photos = ' + json.dumps(records, ensure_ascii=False, indent=2) + ';\n')
    if args.check:
        verify(records)
    total = sum(v['jpegBytes'] + v['webpBytes'] for r in records for v in r['variants'])
    print(f'{len(records)} photographs · {len(records) * len(SIZES) * 2} renditions · {total / 1024 / 1024:.1f} MiB')


if __name__ == '__main__':
    main()
