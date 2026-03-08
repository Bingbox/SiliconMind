#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';
import { existsSync } from 'fs';

const execAsync = promisify(exec);

async function ocrImage(imagePath, lang = 'eng+chi_sim') {
  try {
    if (!existsSync(imagePath)) {
      console.error(`Error: File not found: ${imagePath}`);
      process.exit(1);
    }

    console.log(`Performing OCR on: ${imagePath}`);
    console.log(`Language: ${lang === 'eng+chi_sim' ? 'English + Chinese Simplified' : lang}`);
    
    // Use tesseract with output to stdout
    const cmd = `tesseract "${imagePath}" stdout -l ${lang}`;
    const { stdout } = await execAsync(cmd);
    
    console.log('\n=== OCR Result ===');
    console.log(stdout.trim());
    console.log('=================\n');
    
    // Also try to get confidence data
    try {
      const cmdBox = `tesseract "${imagePath}" stdout -l ${lang} --psm 6`;
      const { stdout: boxOut } = await execAsync(cmdBox);
    } catch (e) {
      // ignore box errors
    }
    
  } catch (error) {
    console.error(`Error: ${error.message}`);
    console.error('\nMake sure Tesseract OCR is installed:');
    console.error('  apt install tesseract-ocr tesseract-ocr-chi-sim');
    process.exit(1);
  }
}

const imagePath = process.argv[2];
const lang = process.argv[3] || 'eng+chi_sim';

if (!imagePath) {
  console.error('Usage: node ocr.mjs "/path/to/image.jpg" [language]');
  console.error('Languages: eng (English), chi_sim (Chinese Simplified), jpn, kor, etc.');
  console.error('Default: eng+chi_sim (English + Chinese Simplified)');
  process.exit(1);
}

ocrImage(imagePath, lang);
