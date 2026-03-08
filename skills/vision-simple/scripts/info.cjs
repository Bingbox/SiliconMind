#!/usr/bin/env node
const { execSync } = require('child_process');
const path = require('path');

const imagePath = process.argv[2];

if (!imagePath) {
  console.error('Usage: node info.mjs <image-path>');
  process.exit(1);
}

const fs = require('fs');
if (!fs.existsSync(imagePath)) {
  console.error(`Error: File not found: ${imagePath}`);
  process.exit(1);
}

try {
  // Use ImageMagick identify to get image info
  const output = execSync(`identify -format "%f: %wx%h %m %b" "${imagePath}"`, { encoding: 'utf8' });
  console.log(output.trim());
} catch (err) {
  // Fallback to basic file info
  const stats = fs.statSync(imagePath);
  console.log(`${path.basename(imagePath)}: ${stats.size} bytes`);
}
