#!/usr/bin/env node
const { execSync } = require('child_process');
const path = require('path');

const inputPath = process.argv[2];
const outputPath = process.argv[3];

if (!inputPath || !outputPath) {
  console.error('Usage: node convert.mjs <input> <output> [--format png] [--resize WxH]');
  process.exit(1);
}

const fs = require('fs');
if (!fs.existsSync(inputPath)) {
  console.error(`Error: Input file not found: ${inputPath}`);
  process.exit(1);
}

// Parse options
const args = process.argv.slice(2);
const formatIdx = args.indexOf('--format');
const resizeIdx = args.indexOf('--resize');

let format = 'png';
let resize = null;

if (formatIdx !== -1 && args[formatIdx + 1]) {
  format = args[formatIdx + 1];
}
if (resizeIdx !== -1 && args[resizeIdx + 1]) {
  resize = args[resizeIdx + 1];
}

// Build convert command
let cmd = `convert "${inputPath}"`;
if (resize) {
  cmd += ` -resize ${resize}`;
}
cmd += ` "${outputPath}"`;

try {
  execSync(cmd, { stdio: 'inherit' });
  console.log(`Converted ${inputPath} → ${outputPath}`);
} catch (err) {
  console.error(`Conversion failed: ${err.message}`);
  process.exit(1);
}
