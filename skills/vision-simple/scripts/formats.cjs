#!/usr/bin/env node
const { execSync } = require('child_process');

try {
  // List supported formats via ImageMagick
  const output = execSync('convert -list format', { encoding: 'utf8' });
  const lines = output.split('\n');

  console.log('Supported image formats (ImageMagick):\n');
  lines.forEach(line => {
    // Format lines typically start with spaces followed by format info
    if (line.match(/^[ *]/)) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 2) {
        const format = parts[0];
        const desc = parts.slice(1).join(' ');
        console.log(`  ${format.padEnd(10)} ${desc}`);
      }
    }
  });
} catch (err) {
  console.error('Error: ImageMagick not available or format list failed');
  process.exit(1);
}
