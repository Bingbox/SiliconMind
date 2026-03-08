#!/usr/bin/env node

import { spawn } from 'child_process';
import { join } from 'path';

// Simple wrapper for speech recognition
// Supports: vosk (lightweight) or whisper (heavy)

async function transcribe(audioPath, options = {}) {
  const { model = 'vosk-small', language = 'zh' } = options;
  
  console.log(`Transcribing: ${audioPath}`);
  console.log(`Model: ${model}, Language: ${language}`);
  
  // Convert audio to WAV if needed (using ffmpeg)
  if (!audioPath.endsWith('.wav')) {
    const wavPath = audioPath.replace(/\.[^.]+$/, '.wav');
    console.log(`Converting to WAV: ${wavPath}`);
    
    await new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-i', audioPath,
        '-acodec', 'pcm_s16le',
        '-ar', '16000',
        '-ac', '1',
        '-y',
        wavPath
      ]);
      
      ffmpeg.on('close', (code) => {
        if (code === 0) resolve();
        else reject(new Error(`FFmpeg failed with code ${code}`));
      });
      
      ffmpeg.stderr.on('data', (data) => {
        console.error(`FFmpeg: ${data.toString().trim()}`);
      });
    });
    
    audioPath = wavPath;
  }
  
  // Use vosk or whisper based on model
  if (model.startsWith('vosk')) {
    // Vosk is lightweight and fast
    const pythonScript = `
import sys
import json
from vosk import Model, KaldiRecognizer
import wave

wf = wave.open(sys.argv[1], "rb")
if wf.getnchannels() != 1 or wf.getsampwidth() != 2 or wf.getcomptype() != "NONE":
    print("Audio file must be WAV format mono PCM")
    sys.exit(1)

model_path = "${model === 'vosk-small' ? '/opt/vosk-models/vosk-model-small-zh-0.22' : '/opt/vosk-models/vosk-model-zh-0.22'}"
model = Model(model_path)
rec = KaldiRecognizer(model, wf.getframerate())
rec.SetWords(True)

results = []
while True:
    data = wf.readframes(4000)
    if len(data) == 0:
        break
    if rec.AcceptWaveform(data):
        results.append(json.loads(rec.Result()))

results.append(json.loads(rec.FinalResult()))
print(json.dumps(results, ensure_ascii=False, indent=2))
`;
    
    const { spawn } = await import('child_process');
    const py = spawn('python3', ['-c', pythonScript, audioPath]);
    
    let output = '';
    py.stdout.on('data', (data) => output += data.toString());
    py.stderr.on('data', (data) => console.error(`Python: ${data.toString().trim()}`));
    
    const code = await new Promise((resolve, reject) => {
      py.on('close', resolve);
      py.on('error', reject);
    });
    
    if (code !== 0) {
      throw new Error(`Transcription failed with code ${code}`);
    }
    
    // Parse and format results
    try {
      const results = JSON.parse(output);
      const texts = results
        .filter(r => r.text)
        .map(r => r.text)
        .join(' ');
      console.log(`\nTranscription: ${texts}`);
    } catch (e) {
      console.error('Failed to parse transcription result');
      console.error(output);
    }
    
  } else {
    // Whisper (requires openai-whisper)
    const { spawn } = await import('child_process');
    const py = spawn('python3', [
      '-c',
      `
import whisper
import sys
import json

model = whisper.load_model("${model}")
result = model.transcribe("${audioPath}", language="${language}")
print(json.dumps({"text": result["text"]}, ensure_ascii=False, indent=2))
`,
      audioPath
    ]);
    
    let output = '';
    py.stdout.on('data', (data) => output += data.toString());
    py.stderr.on('data', (data) => console.error(`Whisper: ${data.toString().trim()}`));
    
    const code = await new Promise((resolve) => {
      py.on('close', resolve);
    });
    
    if (code !== 0) {
      throw new Error(`Whisper failed with code ${code}`);
    }
    
    try {
      const result = JSON.parse(output);
      console.log(`\nTranscription: ${result.text}`);
    } catch (e) {
      console.error(output);
    }
  }
}

// Main
const audioPath = process.argv[2];
const options = {};

// Parse simple options
for (let i = 3; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg === '--model' && process.argv[i+1]) {
    options.model = process.argv[++i];
  } else if (arg === '--language' && process.argv[i+1]) {
    options.language = process.argv[++i];
  }
}

if (!audioPath) {
  console.error('Usage: node transcribe.mjs "/path/to/audio.mp3" [--model vosk-small|whisper-tiny] [--language zh|en]');
  process.exit(1);
}

transcribe(audioPath, options).catch(err => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
