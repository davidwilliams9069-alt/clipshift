'use client';

interface Props {
  progress: number;
  log: string;
}

export default function ProgressBar({ progress, log }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-300 font-medium">Processing video…</span>
        <span className="font-mono text-indigo-400">{progress}%</span>
      </div>
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${Math.max(progress, 2)}%` }}
        />
      </div>
      {log && (
        <div className="mt-2 bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2">
          <p className="text-xs font-mono text-slate-500 truncate">{log}</p>
        </div>
      )}
    </div>
  );
}
