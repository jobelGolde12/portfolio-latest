'use client';

import { useEffect, useState } from 'react';
import { perfStats, resetPerfStats } from '@/lib/three/perf';

/** DOM readout of frame rate and draw calls. Enabled with `?perf=1`. */
export default function PerfOverlay() {
  const [visible, setVisible] = useState(false);
  const [snapshot, setSnapshot] = useState({ ...perfStats });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(new URLSearchParams(window.location.search).has('perf'));
    }, 0);
    return () => {
      window.clearTimeout(timer);
      resetPerfStats();
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const id = window.setInterval(() => setSnapshot({ ...perfStats }), 500);
    return () => window.clearInterval(id);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed left-3 top-1/2 z-40 -translate-y-1/2 border border-white/15 bg-black/70 px-2 py-1.5 font-mono text-[10px] leading-relaxed text-white/70 backdrop-blur-md">
      <div>{snapshot.fps > 0 ? `${snapshot.fps.toFixed(0)} fps` : '— fps'}</div>
      <div>{snapshot.frameMs > 0 ? `${snapshot.frameMs.toFixed(1)} ms` : '— ms'}</div>
      <div>{snapshot.calls} calls</div>
      <div>{(snapshot.triangles / 1000).toFixed(0)}k tris</div>
      <div className="text-white/40">{snapshot.tier}</div>
    </div>
  );
}
