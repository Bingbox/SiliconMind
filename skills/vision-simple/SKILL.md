---
name: vision-simple
description: Simple image viewing and basic vision operations (view, info, convert)
homepage: https://github.com/openclaw
metadata: {"clawdbot":{"emoji":"👁️","requires":{"bins":["file","display","convert"]},"primaryEnv":null}}
---

# Vision Simple

Simple computer vision utilities for viewing and inspecting images.

## View image

```bash
node {baseDir}/scripts/view.mjs "/path/to/image.jpg"
```

## Get image info

```bash
node {baseDir}/scripts/info.mjs "/path/to/image.jpg"
```

## OCR (extract text from image)

```bash
node {baseDir}/scripts/ocr.mjs "/path/to/image.jpg"
node {baseDir}/scripts/ocr.mjs "/path/to/chinese-image.jpg" chi_sim
```

Options:
- Language codes: `eng`, `chi_sim`, `jpn`, `kor`, or combine: `eng+chi_sim`
- Default: English + Chinese Simplified

## Convert image

```bash
node {baseDir}/scripts/convert.mjs "/path/to/input.jpg" "/path/to/output.png" --format png --resize 800x600
```

## List supported formats

```bash
node {baseDir}/scripts/formats.mjs
```

Notes:
- Requires ImageMagick (convert, identify) and/or feh for viewing
- Supports JPEG, PNG, GIF, WebP, BMP, TIFF formats
- Use absolute paths for best compatibility
