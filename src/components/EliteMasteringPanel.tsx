import { useAudioStore } from '../stores/audioStore';
import { useDSPStore } from '../stores/dspStore';
import { Knob } from './Knob';
import { exportHQ } from '../lib/masterLimiter';

const MASTER_MODULES = [
  { 
    id: 'magic3', 
    title: 'The Magic 3', 
    icon: '✨',
    controls: [
      { id: 'tubeWarmth', label: 'Tube Warmth', sublabel: 'Harmonic Sat', min: 0, max: 1, default: 0.4, color: '#FF8800' },
      { id: 'airGlow', label: 'Air Glow', sublabel: 'High Shelf', min: 0, max: 1, default: 0.3, color: '#00FFFF' },
      { id: 'peakTamer', label: 'Peak Tamer', sublabel: 'Soft Limiter', min: 0, max: 1, default: 0.5, color: '#FFBB00' }
    ]
  },
  { 
    id: 'surgicalElite', 
    title: 'Surgical Elite', 
    icon: '🔬',
    controls: [
      { id: 'spectralClarity', label: 'Spectral Clarity', sublabel: 'Masking Redux', min: 0, max: 1, default: 0.2, color: '#00FF88' },
      { id: 'highWidth', label: 'High Width', sublabel: 'Stereo Focus', min: 0, max: 2, default: 1.0, color: '#0088FF' },
      { id: 'push', label: 'Push', sublabel: 'Exciter', min: 0, max: 1, default: 0.3, color: '#FF00FF' }
    ]
  },
  { 
    id: 'glueBus', 
    title: 'Analog Glue Bus', 
    icon: '🔗',
    controls: [
      { id: 'threshold', label: 'Threshold', sublabel: 'Master Comp', min: -60, max: 0, default: -12, unit: 'dB' },
      { id: 'ratio', label: 'Ratio', sublabel: 'Density', min: 1, max: 10, default: 2, unit: ':1' },
      { id: 'autoRelease', label: 'Auto Release', sublabel: 'Prog Timing', min: 0.01, max: 1, default: 0.1, unit: 's' }
    ]
  },
  { 
    id: 'tape', 
    title: 'Tape Saturator', 
    icon: '📼',
    controls: [
      { id: 'tapeDrive', label: 'Tape Drive', sublabel: 'Input Gain', min: 0, max: 1, default: 0.3 },
      { id: 'fluxDensity', label: 'Flux Density', sublabel: 'Mag Saturation', min: 0, max: 1, default: 0.5 },
      { id: 'tapeHiss', label: 'Tape Hiss', sublabel: 'Noise Floor', min: 0, max: 0.1, default: 0.01 }
    ]
  },
  { 
    id: 'multiband', 
    title: 'Multiband Priority', 
    icon: '🌈',
    controls: [
      { id: 'lowGain', label: 'Low', sublabel: 'Impact', min: 0, max: 2, default: 1.0, color: '#00FF88' },
      { id: 'midGain', label: 'Mid', sublabel: 'Definition', min: 0, max: 2, default: 1.0, color: '#00FF88' },
      { id: 'highGain', label: 'High', sublabel: 'Sheen', min: 0, max: 2, default: 1.0, color: '#00CCFF' }
    ]
  },
  { 
    id: 'imager', 
    title: 'Precision Imager', 
    icon: '🌐',
    controls: [
      { id: 'rotation', label: 'Rotation', sublabel: 'M/S Pan', min: -180, max: 180, default: 0, unit: '°' },
      { id: 'asymmetry', label: 'Asymmetry', sublabel: 'L/R Balance', min: -1, max: 1, default: 0 }
    ]
  },
  { 
    id: 'limiter', 
    title: 'Final Limiter Stage', 
    icon: '🚫',
    controls: [
      { id: 'ceiling', label: 'Ceiling', sublabel: 'Brickwall', min: -6, max: 0, default: -0.1, unit: 'dB' }
    ]
  }
];

export const EliteMasteringPanel = () => {
  const { audioBuffer } = useAudioStore();
  const dsp = useDSPStore();

  const handleParamChange = (id: string, val: number) => {
    dsp.updateStage('mastering', { [id]: val });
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
    <div className="h-full overflow-y-auto no-scrollbar p-8">
      <div className="flex flex-col gap-6 pb-8">
        <div className="grid grid-cols-4 gap-4">
          {MASTER_MODULES.slice(0, 4).map(module => (
            <MasterModuleCard 
              key={module.id} 
              module={module} 
              params={dsp.mastering} 
              onParamChange={handleParamChange} 
              audioBuffer={audioBuffer}
            />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-4">
          {MASTER_MODULES.slice(4, 7).map(module => (
            <MasterModuleCard 
              key={module.id} 
              module={module} 
              params={dsp.mastering} 
              onParamChange={handleParamChange} 
              isLimiter={module.id === 'limiter'} 
              audioBuffer={audioBuffer}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const MasterModuleCard = ({ module, params, onParamChange, isLimiter, audioBuffer }: any) => (
  <div className="bg-[#0F1420] border border-white/5 rounded-2xl p-6 flex flex-col gap-6 shadow-xl relative overflow-hidden group">
    <div className="flex items-center gap-3 z-10">
       <span className="text-lg">{module.icon}</span>
       <span className="text-[10px] font-black uppercase italic tracking-widest text-[#00FF88]">{module.title}</span>
    </div>

    <div className={`grid ${module.controls.length > 2 ? 'grid-cols-3' : 'grid-cols-2'} gap-4 items-center justify-items-center`}>
      {module.controls.map((ctrl: any) => (
        <Knob
          key={ctrl.id}
          label={ctrl.label}
          sublabel={ctrl.sublabel}
          min={ctrl.min}
          max={ctrl.max}
          value={params[`${module.id}_${ctrl.id}`]}
          onChange={(val: number) => onParamChange(`${module.id}_${ctrl.id}`, val)}
          color={ctrl.color || '#00FF88'}
        />
      ))}
      {isLimiter && (
        <div className="flex flex-col gap-2 w-full pt-4">
           <button 
             onClick={() => audioBuffer && exportHQ(audioBuffer)}
             className="accent-btn py-3 w-full text-[10px] font-black disabled:opacity-30"
             disabled={!audioBuffer}
           >
             EXPORT HQ
           </button>
        </div>
      )}
    </div>
    <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
  </div>
);
