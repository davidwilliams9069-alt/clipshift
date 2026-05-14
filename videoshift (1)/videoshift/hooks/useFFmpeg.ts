'use client';

import { useRef, useState, useCallback } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

export interface TransformOptions {
  flip: boolean;
  speedFactor: number;
  pitchFactor: number;
  brightness: number;
  contrast: number;
  addNoise: boolean;
  addWatermark: boolean;
  watermarkText: string;
}

export interface FFmpegState {
  loaded: boolean;
  loading: boolean;
  processing: boolean;
  progress: number;
  log: string;
  error: string | null;
}

const CDN_BASE = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';

export function useFFmpeg() {
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const [state, setState] = useState<FFmpegState>({
    loaded: false,
    loading: false,
    processing: false,
    progress: 0,
    log: '',
    error: null,
  });

  const updateState = (partial: Partial<FFmpegState>) =>
    setState((prev) => ({ ...prev, ...partial }));

  const load = useCallback(async () => {
    if (ffmpegRef.current?.loaded) return;
    updateState({ loading: true, error: null });
    try {
      const ffmpeg = new FFmpeg();
      ffmpegRef.current = ffmpeg;

      ffmpeg.on('log', ({ message }) => {
        updateState({ log: message });
      });

      ffmpeg.on('progress', ({ progress }) => {
        updateState({ progress: Math.round(progress * 100) });
      });

      await ffmpeg.load({
        coreURL: await toBlobURL(`${CDN_BASE}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${CDN_BASE}/ffmpeg-core.wasm`, 'application/wasm'),
      });

      updateState({ loaded: true, loading: false });
    } catch (err) {
      updateState({
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load FFmpeg',
      });
    }
  }, []);

  const processVideo = useCallback(
    async (file: File, options: TransformOptions): Promise<Blob | null> => {
      const ffmpeg = ffmpegRef.current;
      if (!ffmpeg || !ffmpeg.loaded) {
        updateState({ error: 'FFmpeg is not loaded yet.' });
        return null;
      }

      updateState({ processing: true, progress: 0, error: null, log: '' });

      try {
        const inputName = 'input.mp4';
        const outputName = 'output.mp4';

        await ffmpeg.writeFile(inputName, await fetchFile(file));

        const videoFilters: string[] = [];
        const audioFilters: string[] = [];

        if (options.flip) {
          videoFilters.push('hflip');
        }

        if (options.speedFactor !== 1.0) {
          const pts = (1 / options.speedFactor).toFixed(4);
          videoFilters.push(`setpts=${pts}*PTS`);
        }

        const brightnessNorm = options.brightness - 1;
        const contrastVal = options.contrast;
        videoFilters.push(
          `eq=brightness=${brightnessNorm.toFixed(3)}:contrast=${contrastVal.toFixed(3)}`
        );

        if (options.speedFactor !== 1.0) {
          const clampedTempo = Math.max(0.5, Math.min(2.0, options.speedFactor));
          audioFilters.push(`atempo=${clampedTempo.toFixed(4)}`);
        }

        if (options.pitchFactor !== 1.0) {
          audioFilters.push(
            `asetrate=44100*${options.pitchFactor.toFixed(4)},aresample=44100`
          );
        }

        const vfArg = videoFilters.length > 0 ? videoFilters.join(',') : 'null';
        const afArg = audioFilters.length > 0 ? audioFilters.join(',') : 'anull';

        const ffmpegArgs: string[] = [
          '-i', inputName,
          '-vf', vfArg,
          '-af', afArg,
          '-c:v', 'libx264',
          '-preset', 'veryfast',
          '-crf', '24',
          '-c:a', 'aac',
          '-b:a', '128k',
          '-movflags', '+faststart',
        ];

        if (options.addNoise) {
          const noiseArgs = buildNoiseOverlay(inputName, ffmpegArgs, afArg, options);
          await ffmpeg.exec(noiseArgs);
        } else {
          ffmpegArgs.push('-y', outputName);
          await ffmpeg.exec(ffmpegArgs);
        }

        if (options.addWatermark && options.watermarkText.trim()) {
          await applyWatermark(ffmpeg, outputName, options.watermarkText);
        }

        const data = await ffmpeg.readFile(outputName);
        const blob = new Blob([data], { type: 'video/mp4' });

        await ffmpeg.deleteFile(inputName).catch(() => {});
        await ffmpeg.deleteFile(outputName).catch(() => {});

        updateState({ processing: false, progress: 100 });
        return blob;
      } catch (err) {
        updateState({
          processing: false,
          error: err instanceof Error ? err.message : 'Processing failed',
        });
        return null;
      }
    },
    []
  );

  return { state, load, processVideo };
}

function buildNoiseOverlay(
  inputName: string,
  baseArgs: string[],
  afArg: string,
  options: TransformOptions
): string[] {
  const outputName = 'output.mp4';
  const vfIndex = baseArgs.indexOf('-vf');
  const vfArg = vfIndex !== -1 ? baseArgs[vfIndex + 1] : 'null';

  const noiseAf = afArg === 'anull'
    ? 'amix=inputs=2:duration=shortest:weights=1 0.04'
    : `${afArg},amix=inputs=2:duration=shortest:weights=1 0.04`;

  return [
    '-i', inputName,
    '-f', 'lavfi',
    '-i', 'aevalsrc=sin(2*PI*440*t)*0.003:s=44100:c=stereo',
    '-filter_complex',
    `[0:v]${vfArg}[vout];[0:a]${afArg}[amain];[1:a][amain]amix=inputs=2:duration=first:weights=0.04 1[aout]`,
    '-map', '[vout]',
    '-map', '[aout]',
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '24',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-movflags', '+faststart',
    '-y', outputName,
  ];
}

async function applyWatermark(ffmpeg: FFmpeg, inputName: string, text: string) {
  const watermarkedName = 'watermarked.mp4';
  const safeText = text.replace(/'/g, "\\'").replace(/:/g, '\\:');
  const drawtext = [
    `text='${safeText}'`,
    `fontsize=24`,
    `fontcolor=white@0.25`,
    `x='mod(t*60\\,w-text_w)'`,
    `y='mod(t*40\\,h-text_h)'`,
    `shadowcolor=black@0.2`,
    `shadowx=1`,
    `shadowy=1`,
  ].join(':');

  await ffmpeg.exec([
    '-i', inputName,
    '-vf', `drawtext=${drawtext}`,
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '24',
    '-c:a', 'copy',
    '-y', watermarkedName,
  ]);

  const data = await ffmpeg.readFile(watermarkedName);
  await ffmpeg.writeFile(inputName, data);
  await ffmpeg.deleteFile(watermarkedName).catch(() => {});
}
