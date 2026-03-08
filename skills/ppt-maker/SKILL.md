---
name: ppt-maker
description: Create PowerPoint presentations programmatically
homepage: https://github.com/scanny/python-pptx
metadata: {"clawdbot":{"emoji":"📊","requires":{"bins":["python3"],"env":[]},"primaryEnv":null}}
---

# PPT Maker

Create PowerPoint (.pptx) presentations using Python python-pptx library.

## Create presentation from JSON

```bash
node {baseDir}/scripts/create.mjs "/path/to/presentation.json" "/path/to/output.pptx"
```

## Create simple presentation

```bash
node {baseDir}/scripts/create-simple.mjs --title "My Presentation" --subtitle "Subtitle" --output "/path/to/output.pptx"
```

## JSON format example

```json
{
  "title": "Presentation Title",
  "slides": [
    {
      "type": "title",
      "title": "Slide 1 Title",
      "subtitle": "Slide 1 Subtitle"
    },
    {
      "type": "content",
      "title": "Slide 2 Title",
      "bullets": ["Point 1", "Point 2", "Point 3"]
    },
    {
      "type": "image",
      "title": "Slide with Image",
      "imagePath": "/path/to/image.jpg",
      "caption": "Image caption"
    }
  ]
}
```

## Options

- `--title`: Presentation title (for simple mode)
- `--subtitle`: Subtitle (for simple mode)
- `--output`: Output file path (required)
- `--template`: Optional template file

## Dependencies

- Python 3.x
- python-pptx library (`pip install python-pptx`)
- Optional: pillow for image handling

## Notes

- Supports text, bullet points, images
- Can add charts, tables (advanced)
- Uses default PowerPoint template unless specified
- Images must be JPEG or PNG
