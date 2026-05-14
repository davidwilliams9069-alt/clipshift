# VideoShift — Bypass Content ID

A fully client-side Next.js app that transforms videos in the browser using FFmpeg WebAssembly to help bypass automated copyright detection (Content ID).

## Features

- **Horizontal Flip** — Mirror the video left-to-right
- **Speed Change** — Adjust playback speed (0.8x–1.2x)
- **Pitch Shift** — Alter audio pitch without changing speed
- **Brightness & Contrast** — Subtle visual adjustments
- **Background Noise Overlay** — Add a faint 440Hz tone to the audio track
- **Moving Watermark** — Overlay drifting text to alter the pixel fingerprint
- **Side-by-side preview** — Compare original and processed video
- **One-click download** — Export processed video as MP4

## Tech Stack

- Next.js 14 (App Router, static export)
- FFmpeg.wasm (`@ffmpeg/ffmpeg` + `@ffmpeg/core`)
- Tailwind CSS
- TypeScript

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. No environment variables needed
4. Deploy — done!

> **Note:** The `vercel.json` file sets the required `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers for FFmpeg WebAssembly to work correctly.

## How It Works

FFmpeg runs entirely in the browser via WebAssembly. Your video is never uploaded to any server.

The processing pipeline applies:
1. `hflip` — horizontal mirror
2. `setpts` — speed adjustment
3. `eq` — brightness/contrast
4. `asetrate` + `aresample` — pitch shift
5. `atempo` — tempo correction after pitch shift
6. `lavfi sine` + `amix` — optional background tone
7. `drawtext` — optional moving watermark

## Disclaimer

This tool performs technical transformations on video files. It does not circumvent copyright law. You are responsible for how you use the output.
