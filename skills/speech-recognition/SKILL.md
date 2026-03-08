---
name: speech-recognition
description: Speech-to-text using Whisper or other engines
homepage: https://github.com/openai/whisper
metadata: {"clawdbot":{"emoji":"🎤","requires":{"bins":["python3"],"env":["WHISPER_MODEL"]},"primaryEnv":"WHISPER_MODEL"}}
---

# Speech Recognition

Convert speech/audio files to text using OpenAI Whisper.

## Transcribe audio

```bash
node {baseDir}/scripts/transcribe.mjs "/path/to/audio.mp3"
node {baseDir}/scripts/transcribe.mjs "/path/to/audio.wav" --model medium
```

## Options

- `--model <size>`: Whisper model size (tiny, base, small, medium, large). Default: base
- `--language <code>`: Language code (zh, en, etc). Auto-detect if not set
- `--output <format>`: Output format (txt, srt, json). Default: txt

## Supported formats

MP3, MP4, WAV, WEBM, FLAC, M4A, etc. (any format FFmpeg supports)

## Setup

1. Install Python Whisper: `pip install openai-whisper`
2. Optional: Set WHISPER_MODEL environment variable to pre-load a model
3. First run will download the model (size varies: 75MB - 3GB)

Notes:
- Uses openai-whisper Python package
- GPU acceleration optional (requires CUDA)
- For Chinese audio, use --language zh or set WHISPER_MODEL=medium/large
