'use client';

import { TransformOptions } from '@/hooks/useFFmpeg';

interface Props {
  options: TransformOptions;
  onChange: (opts: TransformOptions) => void;
  disabled: boolean;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-slate-300">{label}</label>
        <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-indigo-500
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:transition-colors
          [&::-webkit-slider-thumb]:hover:bg-indigo-400
          disabled:opacity-40 disabled:cursor-not-allowed"
      />
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled: boolean;
}) {
  return (
    <label
      className={`flex items-start gap-3 cursor-pointer group ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      <div className="relative mt-0.5 flex-shrink-0">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div
          className={`w-10 h-5 rounded-full transition-colors duration-200 ${
            checked ? 'bg-indigo-500' : 'bg-slate-600'
          }`}
        />
        <div
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
      <div>
        <div className="text-sm font-medium text-slate-300">{label}</div>
        <div className="text-xs text-slate-500 mt-0.5">{description}</div>
      </div>
    </label>
  );
}

export default function TransformOptionsPanel({ options, onChange, disabled }: Props) {
  const set = <K extends keyof TransformOptions>(key: K, value: TransformOptions[K]) =>
    onChange({ ...options, [key]: value });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">
          Video Transforms
        </h3>
        <div className="space-y-5">
          <Toggle
            label="Horizontal Flip"
            description="Mirror the video left-to-right"
            checked={options.flip}
            onChange={(v) => set('flip', v)}
            disabled={disabled}
          />
          <Slider
            label="Playback Speed"
            value={options.speedFactor}
            min={0.8}
            max={1.2}
            step={0.01}
            display={`${options.speedFactor.toFixed(2)}x`}
            onChange={(v) => set('speedFactor', v)}
            disabled={disabled}
          />
          <Slider
            label="Brightness"
            value={options.brightness}
            min={0.9}
            max={1.1}
            step={0.005}
            display={`${((options.brightness - 1) * 100).toFixed(1)}%`}
            onChange={(v) => set('brightness', v)}
            disabled={disabled}
          />
          <Slider
            label="Contrast"
            value={options.contrast}
            min={0.9}
            max={1.2}
            step={0.005}
            display={`${options.contrast.toFixed(2)}x`}
            onChange={(v) => set('contrast', v)}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="border-t border-slate-800 pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">
          Audio Transforms
        </h3>
        <div className="space-y-5">
          <Slider
            label="Pitch Shift"
            value={options.pitchFactor}
            min={0.9}
            max={1.15}
            step={0.005}
            display={`${options.pitchFactor.toFixed(3)}x`}
            onChange={(v) => set('pitchFactor', v)}
            disabled={disabled}
          />
          <Toggle
            label="Background Noise Overlay"
            description="Add a very quiet 440Hz tone to alter the audio fingerprint"
            checked={options.addNoise}
            onChange={(v) => set('addNoise', v)}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="border-t border-slate-800 pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">
          Visual Overlay
        </h3>
        <div className="space-y-4">
          <Toggle
            label="Moving Watermark"
            description="Overlay faint moving text to alter pixel fingerprint"
            checked={options.addWatermark}
            onChange={(v) => set('addWatermark', v)}
            disabled={disabled}
          />
          {options.addWatermark && (
            <div className="pl-13">
              <input
                type="text"
                value={options.watermarkText}
                disabled={disabled}
                onChange={(e) => set('watermarkText', e.target.value)}
                placeholder="Watermark text..."
                maxLength={40}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200
                  placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50
                  disabled:opacity-40 transition-colors"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
