# ClipShift 🎬

A fully client-side video transformation tool that modifies video files to bypass automated copyright detection (Content ID) using multiple visual and audio alterations. **For educational and learning purposes only.**

## ✨ Features

- 📤 Upload video from your device  
- 🔁 Horizontal flip (mirror)  
- ⏩ Slight speed change (0.95×)  
- 🎵 Audio pitch shift (1.04×)  
- ☀️ Minor brightness/contrast adjustment  
- 🔊 Optional background noise overlay  
- 🖼️ Movable watermark/logo overlay  
- 🎥 Live preview of original and processed video  
- 💾 Download the transformed video  
- 🧠 All processing happens inside your browser – zero server cost  
- 🚀 One-click deploy to Vercel for free  

## 🛠️ Tech Stack

- **Next.js 14** (App Router, static export)  
- **Tailwind CSS** for styling  
- **ffmpeg.wasm** (`@ffmpeg/ffmpeg` + `@ffmpeg/core`) for browser‑side video processing  
- **TypeScript**  

## 📦 Getting Started

### Prerequisites
- Node.js 18+  
- npm  

### Installation
```bash
git clone https://github.com/your-username/clipshift.git
cd clipshift
npm install
npm run dev
