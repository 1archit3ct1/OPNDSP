import { useState, useRef } from 'react';

interface SliderProps {
  value: number;
  min: number;
  max: number;
  label: string;
  unit?: string;
  onChange: (value: number) => void;
  sublabel?: string;
}

export const VerticalSlider = ({ value, min, max, label, unit = "", onChange, sublabel }: SliderProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleInput(e.clientY);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    handleInput(e.clientY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  };

  const handleInput = (clientY: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const height = rect.height;
    const y = clientY - rect.top;
    const percentage = 1 - Math.min(1, Math.max(0, y / height));
    const range = max - min;
    const newValue = min + percentage * range;
    onChange(newValue);
  };

  const percentage = (value - min) / (max - min);

  return (
    <div className="flex flex-col items-center gap-4 group h-full">
      <div 
        ref={trackRef}
        onMouseDown={handleMouseDown}
        className="w-8 flex-1 bg-black/40 border border-white/10 rounded-full relative cursor-ns-resize shadow-inner p-1"
      >
        {/* Fill Track */}
        <div 
           className="absolute bottom-1 left-1 right-1 rounded-full bg-accent/20 transition-all"
           style={{ height: `${percentage * 100}%` }}
        />
        
        {/* Thumb */}
        <div 
          className="absolute left-1/2 -translate-x-1/2 w-6 h-4 bg-white/80 rounded shadow-xl border border-white z-10 transition-shadow active:scale-95"
          style={{ bottom: `calc(${percentage * 100}% - 8px)` }}
        />
        
        {/* Scale Ticks */}
        <div className="absolute inset-x-0 inset-y-8 flex flex-col justify-between items-center opacity-10 pointer-events-none">
           {[...Array(9)].map((_, i) => (
             <div key={i} className="w-1.5 h-[1px] bg-white translate-x-[2px]" />
           ))}
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-1 min-w-[60px]">
        <span className="text-[10px] font-black italic text-white leading-none">
          {value.toFixed(1)}{unit}
        </span>
        <span className="text-[8px] font-black uppercase tracking-widest text-white/40 group-hover:text-white/80 transition-colors text-center">
          {label}
        </span>
        {sublabel && (
           <span className="text-[7px] text-white/20 uppercase font-bold tracking-tighter leading-none whitespace-nowrap">
             {sublabel}
           </span>
        )}
      </div>
    </div>
  );
};
