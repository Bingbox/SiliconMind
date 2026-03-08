#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function listFormats() {
  try {
    const { stdout } = await execAsync('convert -list format');
    
    console.log('Supported Image Formats (ImageMagick):');
    console.log('=======================================\n');
    
    const lines = stdout.split('\n');
    let currentSection = '';
    
    for (const line of lines) {
      if (line.startsWith('  *')) {
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 3) {
          const format = parts[1];
          const description = parts.slice(2).join(' ');
          console.log(`  ${format.padEnd(10)} - ${description}`);
        }
      }
    }
    
    console.log('\n=======================================');
    console.log('Total formats supported by your ImageMagick installation');
    
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

listFormats();
