#!/usr/bin/env node

import { spawn } from 'child_process';
import { join } from 'path';

// Simple PPT creator with title slide and content slides
async function createSimplePresentation(options) {
  const { title, subtitle, output, slides = [] } = options;

  // Build Python script inline
  const pythonScript = `
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

prs = Presentation()

# Title slide
title_slide = prs.slides.add_slide(prs.slide_layouts[0])
title_slide.shapes.title.text = "${title}"
if title_slide.placeholders[1]:
    title_slide.placeholders[1].text = "${subtitle || ''}"

# Content slides
for slide_data in ${JSON.stringify(slides)}:
    slide = prs.slides.add_slide(prs.slide_layouts[1])
    title = slide.shapes.title
    title.text = slide_data.get('title', '')
    
    content = slide.placeholders[1]
    tf = content.text_frame
    tf.clear()
    
    for bullet in slide_data.get('bullets', []):
        p = tf.add_paragraph()
        p.text = bullet
        p.level = 0

prs.save("${output}")
print(f"Presentation saved to ${output}")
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

  console.log(stdout.trim());
}

// Parse command line arguments
const args = {};
let currentKey = null;

for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg.startsWith('--')) {
    currentKey = arg.slice(2);
    args[currentKey] = true;
  } else if (currentKey) {
    args[currentKey] = arg;
    currentKey = null;
  }
}

if (!args.output) {
  console.error('Usage: node create-simple.mjs --title "Title" --subtitle "Subtitle" --output output.pptx');
  console.error('       [--bullets "Point 1" "Point 2" "Point 3"] (multiple bullets supported)');
  process.exit(1);
}

// Collect bullets
const bullets = [];
let collectingBullets = false;
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === '--bullet') {
    collectingBullets = true;
  } else if (collectingBullets && !process.argv[i].startsWith('--')) {
    bullets.push(process.argv[i]);
  }
}

createSimplePresentation({
  title: args.title || 'Presentation',
  subtitle: args.subtitle || '',
  output: args.output,
  slides: bullets.length > 0 ? [{ title: args.title || 'Content', bullets }] : []
}).catch(err => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
