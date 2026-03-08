#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';
import { existsSync } from 'fs';

const execAsync = promisify(exec);

async function viewImage(imagePath) {
  try {
    if (!existsSync(imagePath)) {
      console.error(`Error: File not found: ${imagePath}`);
      process.exit(1);
    }

    // Try feh first (lightweight)
    try {
      await execAsync(`feh "${imagePath}"`);
    } catch (fehError) {
      // Try display (ImageMagick)
      try {
        await execAsync(`display "${imagePath}"`);
      } catch (displayError) {
        console.error('Error: No image viewer available (feh or display required)');
        console.error('Install with: apt install feh or apt install imagemagick');
        process.exit(1);
      }
    }
    
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

const imagePath = process.argv[2];
if (!imagePath) {
  console.error('Usage: node view.mjs "/path/to/image.jpg"');
  process.exit(1);
}

viewImage(imagePath);
