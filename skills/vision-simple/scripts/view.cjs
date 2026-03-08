#!/usr/bin/env node
const { spawn } = require('child_process');
const path = require('path');

const imagePath = process.argv[2];

if (!imagePath) {
  console.error('Usage: node view.mjs <image-path>');
  process.exit(1);
}

// Check if file exists
const fs = require('fs');
if (!fs.existsSync(imagePath)) {
  console.error(`Error: File not found: ${imagePath}`);
  process.exit(1);
}

// Try feh first (lightweight), fallback to display (ImageMagick)
const viewer = process.env.VISION_VIEWER || (require('child_process').execSync('which feh 2>/dev/null').toString().trim() || 'display');

const args = [imagePath];

const proc = spawn(viewer, args, {
  detached: true,
  stdio: 'ignore'
});

proc.on('error', (err) => {
  console.error(`Failed to start viewer: ${err.message}`);
  process.exit(1);
});

proc.unref();
console.log(`Opened ${imagePath} with ${viewer}`);
