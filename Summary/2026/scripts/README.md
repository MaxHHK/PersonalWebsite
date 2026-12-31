# Prepare the 2026 photographs

From `Summary/2026/`:

```sh
python3 -m venv /private/tmp/annual-photos-venv
/private/tmp/annual-photos-venv/bin/pip install -r scripts/requirements-photos.txt
/private/tmp/annual-photos-venv/bin/python scripts/prepare_photos.py --check
```

The script accepts JPEG, PNG, HEIC/HEIF, and DNG files directly inside `pictures/`. Pillow and pillow-heif decode ordinary photographs; rawpy / LibRaw develops the DNG pixels with camera white balance. Originals remain unchanged and are excluded from Git by `pictures/.gitignore`.

`pictures/catalog.json` is the editable source for order, stable sequential IDs, Chinese titles. Existing IDs survive repeated runs; new files receive the next available number. Reorder entries in the catalog to change the gallery sequence without breaking existing URLs. Do not rename or remove original files without updating their catalog entries.

For each image, `pictures/web/` contains JPEG and WebP renditions named `photo-001-640`, `photo-001-1280`, and `photo-001-2400` (with the relevant extension). The number is the maximum long edge, not a forced width. Smaller originals are never enlarged. Original aspect ratios are preserved, orientation is applied to the pixels, and embedded colour profiles are converted to sRGB. Exported files retain only a standard sRGB colour profile; EXIF (including GPS and camera identifiers), XMP, IPTC, and comments are omitted.

`photo-collection.js` and `pictures/web/manifest.json` expose only presentation metadata: IDs, Chinese text, rendition URLs, dimensions, and byte sizes. The gallery loads the current photograph and preloads the next at 1280 pixels; the detail window uses responsive WebP/JPEG sources up to 2400 pixels.

The script caches source hashes and the processing recipe in `pictures/web/.processing-cache.json` (ignored by Git). Unchanged images are skipped; title changes still regenerate the collection and manifest. Use `--force` to rebuild all renditions. Use `--check` to decode and verify every output's dimensions, colour space, and metadata removal.

Commit the script, requirements, catalog, generated collection, and web renditions. Original filenames are recorded in the editorial catalog for maintenance; source EXIF is never copied into the public manifest. If a source disappears or cannot be decoded or colour-converted, the script stops with an error instead of silently publishing a substitute.

To update only titles and display order when originals have been moved or archived, use:

```sh
/private/tmp/annual-photos-venv/bin/python scripts/prepare_photos.py --catalog-only --check
```

This reuses existing renditions, does not discover new files, and publishes only the revised titles and image dimensions. Photo descriptions are omitted from both the catalog and browser manifests.
