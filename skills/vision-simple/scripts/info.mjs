#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';
import { join } from 'path';
import { existsSync } from 'fs';

const execAsync = promisify(exec);

async function getImageInfo(imagePath) {
  try {
    // Check if file exists
    if (!existsSync(imagePath)) {
      console.error(`Error: File not found: ${imagePath}`);
      process.exit(1);
    }

    // Use identify (ImageMagick) to get info
    const { stdout } = await execAsync(`identify -verbose "${imagePath}"`);
    
    // Parse output
    const lines = stdout.split('\n');
    const info = {};
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.includes(':')) {
        const [key, ...valueParts] = trimmed.split(':');
        info[key.trim()] = valueParts.join(':').trim();
      }
    }

    console.log(`Image Information for: ${imagePath}`);
    console.log('=====================================');
    
    if (info.Format) console.log(`Format: ${info.Format}`);
    if (info.Geometry) console.log(`Size: ${info.Geometry}`);
    if (info.Resolution) console.log(`Resolution: ${info.Resolution}`);
    if (info.Depth) console.log(`Depth: ${info.Depth}`);
    if (info.ColorSpace) console.log(`Color Space: ${info.ColorSpace}`);
    if (info.Filesize) console.log(`File Size: ${info.Filesize}`);
    
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

const imagePath = process.argv[2];
if (!imagePath) {
  console.error('Usage: node info.mjs "/path/to/image.jpg"');
  process.exit(1);
}

getImageInfo(imagePath);
