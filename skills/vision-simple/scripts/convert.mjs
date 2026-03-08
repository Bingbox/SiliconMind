#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function convertImage(inputPath, outputPath, options = {}) {
  const { format = 'png', resize } = options;
  
  try {
    let cmd = `convert "${inputPath}"`;
    
    if (resize) {
      cmd += ` -resize ${resize}`;
    }
    
    cmd += ` "${outputPath}"`;
    
    console.log(`Converting: ${inputPath} -> ${outputPath}`);
    console.log(`Options: format=${format}, resize=${resize || 'none'}`);
    
    await execAsync(cmd);
    
    console.log('Conversion complete!');
    
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

const inputPath = process.argv[2];
const outputPath = process.argv[3];
const options = {};

// Parse options
for (let i = 4; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg === '--format' && process.argv[i+1]) {
    options.format = process.argv[++i];
  } else if (arg === '--resize' && process.argv[i+1]) {
    options.resize = process.argv[++i];
  }
}

if (!inputPath || !outputPath) {
  console.error('Usage: node convert.mjs "/input.jpg" "/output.png" [--format png] [--resize 800x600]');
  process.exit(1);
}

convertImage(inputPath, outputPath, options);
