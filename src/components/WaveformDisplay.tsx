import { useEffect, useRef } from 'react';
import { useAudioStore } from '../stores/audioStore';

export const WaveformDisplay = () => {
  const { audioBuffer } = useAudioStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!audioBuffer || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const data = audioBuffer.getChannelData(0);
    const step = Math.ceil(data.length / width);
    const amp = height / 2;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#00FF88';
    ctx.beginPath();
    ctx.moveTo(0, amp);

    for (let i = 0; i < width; i++) {
      let min = 1.0;
      let max = -1.0;
      for (let j = 0; j < step; j++) {
        const datum = data[i * step + j];
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      ctx.fillRect(i, amp + min * amp, 1, Math.max(1, (max - min) * amp));
    }
  }, [audioBuffer]);

  return (
    <div className="h-48 border-t border-b border-white/10 bg-black/40 px-8 py-4 relative group">
      {!audioBuffer ? (
        <div className="h-full w-full bg-white/[0.02] rounded-lg flex items-center justify-center border border-dashed border-white/10">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20">
              Awaiting Signal — Load Audio to Analyze
            </span>
          </div>
        </div>
      ) : (
        <div className="h-full w-full relative">
          <canvas 
            ref={canvasRef} 
            className="w-full h-full opacity-60 group-hover:opacity-80 transition-opacity"
          />
          
          <div className="absolute top-0 left-0 flex items-center gap-4">
             <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur px-2 py-1 rounded border border-white/5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_8px_#00FF88] animate-pulse" />
                <span className="text-[8px] font-black uppercase tracking-tighter text-accent">Active Waveform</span>
             </div>
          </div>

          <div className="absolute bottom-0 left-0 flex items-center gap-4 py-1">
             <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 opacity-50 hover:opacity-100 cursor-pointer transition-opacity">
                   <span className="w-2 h-2 rounded-full border border-accent bg-accent" />
                   <span className="text-[8px] font-bold text-white uppercase tracking-tighter">WET</span>
                </div>
                <div className="flex items-center gap-1.5 opacity-30 hover:opacity-100 cursor-pointer transition-opacity">
                   <span className="w-2 h-2 rounded-full border border-accent" />
                   <span className="text-[8px] font-bold text-white uppercase tracking-tighter">DRY</span>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
