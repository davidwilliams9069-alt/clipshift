'use client';

import dynamic from 'next/dynamic';

const VideoEditor = dynamic(() => import('@/components/VideoEditor'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-xl animate-pulse">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 16h4m10 0h4" />
          </svg>
        </div>
        <p className="text-slate-400 text-sm animate-pulse">Loading VideoShift…</p>
      </div>
    </div>
  ),
});

export default function Home() {
  return <VideoEditor />;
}
