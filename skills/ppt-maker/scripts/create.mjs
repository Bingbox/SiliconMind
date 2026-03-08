#!/usr/bin/env node

import { readFile } from 'fs/promises';
import { spawn } from 'child_process';

async function createPresentation(jsonPath, outputPath) {
  try {
    const jsonContent = await readFile(jsonPath, 'utf-8');
    const config = JSON.parse(jsonContent);

    const { title: presTitle, slides = [] } = config;

    // Build Python script
    const pythonScript = `
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
import os

prs = Presentation()

# Add slides based on config
for slide_config in ${JSON.stringify(slides)}:
    slide_type = slide_config.get('type', 'content')
    
    if slide_type == 'title':
        slide = prs.slides.add_slide(prs.slide_layouts[0])
        title = slide.shapes.title
        title.text = slide_config.get('title', '')
        if slide.placeholders[1]:
            slide.placeholders[1].text = slide_config.get('subtitle', '')
    
    elif slide_type == 'content':
        slide = prs.slides.add_slide(prs.slide_layouts[1])
        title = slide.shapes.title
        title.text = slide_config.get('title', '')
        
        content = slide.placeholders[1]
        tf = content.text_frame
        tf.clear()
        
        for bullet in slide_config.get('bullets', []):
            p = tf.add_paragraph()
            p.text = bullet
            p.level = 0
    
    elif slide_type == 'image':
        slide = prs.slides.add_slide(prs.slide_layouts[5])  # Blank layout
        
        # Add title if provided
        if 'title' in slide_config:
            title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.2), Inches(9), Inches(1))
            tf = title_box.text_frame
            tf.text = slide_config['title']
            tf.paragraphs[0].font.size = Pt(32)
            tf.paragraphs[0].font.bold = True
        
        # Add image
        image_path = slide_config.get('imagePath')
        if image_path and os.path.exists(image_path):
            left = Inches(0.5)
            top = Inches(1.5)
            width = Inches(6)
            slide.shapes.add_picture(image_path, left, top, width=width)
            
            # Add caption if provided
            caption = slide_config.get('caption')
            if caption:
                caption_box = slide.shapes.add_textbox(Inches(0.5), Inches(5), Inches(6), Inches(0.5))
                caption_box.text = caption
                caption_box.text_frame.paragraphs[0].font.size = Pt(12)
                caption_box.text_frame.paragraphs[0].font.italic = True

prs.save("${outputPath}")
print(f"Presentation created: ${outputPath}")
`;

    const py = spawn('python3', ['-c', pythonScript]);

    let stdout = '';
    let stderr = '';

    py.stdout.on('data', (data) => stdout += data.toString());
    py.stderr.on('data', (data) => stderr += data.toString());

    const code = await new Promise((resolve) => {
      py.on('close', resolve);
    });

    if (code !== 0) {
      console.error('Error creating presentation:');
      console.error(stderr);
      process.exit(1);
    }

    console.log(stdout.trim() || '✅ Presentation created successfully');

  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

const jsonPath = process.argv[2];
const outputPath = process.argv[3];

if (!jsonPath || !outputPath) {
  console.error('Usage: node create.mjs "/path/to/config.json" "/path/to/output.pptx"');
  console.error('\nJSON format:');
  console.error('{');
  console.error('  "title": "Presentation Title",');
  console.error('  "slides": [');
  console.error('    { "type": "title", "title": "Slide 1", "subtitle": "Subtitle" },');
  console.error('    { "type": "content", "title": "Slide 2", "bullets": ["Point 1", "Point 2"] },');
  console.error('    { "type": "image", "title": "Slide 3", "imagePath": "/path/to/img.jpg", "caption": "Caption" }');
  console.error('  ]');
  console.error('}');
  process.exit(1);
}

createPresentation(jsonPath, outputPath);
