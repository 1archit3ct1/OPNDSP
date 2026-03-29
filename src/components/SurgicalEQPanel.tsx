import { useAudioStore } from '../stores/audioStore';
import { useDSPStore } from '../stores/dspStore';
import { VerticalSlider } from './VerticalSlider';

const BANDS = [80, 100, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 8000, 16000];

export const SurgicalEQPanel = () => {
  const { audioBuffer } = useAudioStore();
  const dsp = useDSPStore();

  const handleGainChange = (index: number, value: number) => {
    const nextGains = [...dsp.surgicalEQ.gains];
    nextGains[index] = value;
    dsp.updateStage('surgicalEQ', { gains: nextGains });
  };

  const handleFlatten = () => {
    dsp.updateStage('surgicalEQ', { gains: new Array(BANDS.length).fill(0.0) });
  };

  if (!audioBuffer) {
    return (
      <div className="h-full flex items-center justify-center opacity-30 italic">
        <div className="flex flex-col items-center gap-4">
           <span className="w-4 h-4 rounded-full bg-white/20" />
           <span className="text-[10px] font-black uppercase tracking-[0.4em]">Awaiting Signal...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-8 gap-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-black italic tracking-widest text-[#00FF88] uppercase">Step 1: Surgical EQ Core</h2>
          <p className="text-[10px] uppercase font-bold text-white/40 tracking-tighter">Clean up harsh resonances before processing</p>
        </div>
        <button 
          onClick={handleFlatten}
          className="text-[10px] font-bold uppercase tracking-widest border border-white/10 px-4 py-2 rounded hover:bg-white/5 transition-colors text-white/60"
        >
          Flatten All Bands
        </button>
      </div>

      {/* EQ Faders */}
      <div className="flex-1 flex gap-2 justify-between items-end overflow-x-auto no-scrollbar pb-4 px-2">
        {BANDS.map((freq, idx) => (
          <VerticalSlider
            key={freq}
            label={freq >= 1000 ? `${(freq/1000).toFixed(1)}k` : `${freq}`}
            sublabel="Hz"
            unit="dB"
            min={-18}
            max={18}
            value={dsp.surgicalEQ.gains[idx]}
            onChange={(val) => handleGainChange(idx, val)}
          />
        ))}
      </div>
    </div>
  );
};
