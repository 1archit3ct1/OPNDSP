import { useState, useEffect, useRef } from 'react';

interface KnobProps {
  value: number;
  min: number;
  max: number;
  label: string;
  color?: string;
  onChange: (value: number) => void;
  sublabel?: string;
}

export const Knob = ({ value, min, max, label, color = '#00FF88', onChange, sublabel }: KnobProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const startValue = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startY.current = e.clientY;
    startValue.current = value;
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    const deltaY = startY.current - e.clientY;
    const range = max - min;
    const sensitivity = 200; // pixels for full range
    const newValue = Math.min(max, Math.max(min, startValue.current + (deltaY / sensitivity) * range));
    onChange(newValue);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  };

  const percentage = (value - min) / (max - min);
  const angle = percentage * 270 - 135; // -135 to 135 degrees

  return (
    <div className="flex flex-col items-center gap-2 group">
      <div 
        className="relative w-16 h-16 cursor-ns-resize"
        onMouseDown={handleMouseDown}
      >
        {/* SVG Background Circle */}
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          <circle 
            cx="50" cy="50" r="40" 
            fill="transparent" 
            stroke="rgba(255,255,255,0.05)" 
            strokeWidth="8"
          />
          <circle 
             cx="50" cy="50" r="40" 
             fill="transparent" 
             stroke={color} 
             strokeWidth="8"
             strokeDasharray="251.2"
             strokeDashoffset={251.2 * (1 - (percentage * 0.75))}
             style={{ transition: isDragging ? 'none' : 'stroke-dashoffset 0.1s' }}
             strokeLinecap="round"
             transform="rotate(135 50 50)"
          />
        </svg>

        {/* Knob Inner */}
        <div className="absolute inset-2 bg-gradient-to-br from-white/10 to-transparent rounded-full border border-white/10 shadow-xl flex items-center justify-center">
           <div 
             className="w-1 h-4 bg-white/40 rounded-full absolute -top-1 origin-bottom"
             style={{ transform: `rotate(${angle}deg) translateY(-8px)` }}
           />
           <div className="text-[10px] font-black text-white/40 group-hover:text-white/80 transition-colors uppercase italic tracking-tighter">
             {value.toFixed(2)}
           </div>
        </div>
      </div>
      
      <div className="flex flex-col items-center">
        <span className="text-[9px] font-black uppercase tracking-widest text-white/40 group-hover:text-white/80 transition-colors">
          {label}
        </span>
        {sublabel && (
           <span className="text-[7px] text-white/20 uppercase font-bold tracking-tighter leading-none mt-0.5">
             {sublabel}
           </span>
        )}
      </div>
    </div>
  );
};
