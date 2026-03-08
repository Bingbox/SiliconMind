#!/usr/bin/env node

// Test script to verify speech recognition setup
import { execSync } from 'child_process';
import { existsSync } from 'fs';

console.log('=== Speech Recognition Skill Test ===\n');

// 1. Check Python
try {
  const pyVer = execSync('python3 --version').toString().trim();
  console.log(`✅ Python: ${pyVer}`);
} catch (e) {
  console.log('❌ Python not found');
}

// 2. Check Vosk
try {
  execSync('python3 -c "import vosk; print(\'Vosk OK\')"', { stdio: 'pipe' });
  console.log('✅ Vosk Python package installed');
} catch (e) {
  console.log('❌ Vosk not installed');
}

// 3. Check FFmpeg
try {
  const ffmpegVer = execSync('ffmpeg -version | head -1').toString().trim();
  console.log(`✅ FFmpeg: ${ffmpegVer.split(' ')[3]}`);
} catch (e) {
  console.log('❌ FFmpeg not found');
}

// 4. Check model
const modelPath = '/opt/vosk-models/vosk-model-small-zh-0.22';
if (existsSync(modelPath)) {
  console.log(`✅ Vosk model: ${modelPath}`);
} else {
  console.log(`⚠️  Vosk model not found at ${modelPath}`);
  console.log('   To install: download from https://alphacephei.com/vosk/models');
}

console.log('\n=== Test Complete ===');
console.log('\nTo use:');
console.log('  node transcribe.mjs "/path/to/audio.mp3" --model vosk-small --language zh');
