import { useAudioStore } from '../stores/audioStore';
import { useDSPStore } from '../stores/dspStore';
import { Knob } from './Knob';

const MODULES = [
  { 
    id: 'dynamics', 
    title: 'Dynamics Processing', 
    icon: '⚡',
    controls: [
      { id: 'threshold', label: 'Threshold', sublabel: 'Level Gate', min: -60, max: 0, default: -20, unit: 'dB' },
      { id: 'ratio', label: 'Ratio', sublabel: 'Compression', min: 1, max: 20, default: 4, unit: ':1' },
      { id: 'attack', label: 'Attack', sublabel: 'Onset Delay', min: 1, max: 200, default: 20, unit: 'ms' },
      { id: 'makeup', label: 'Makeup', sublabel: 'Gain Boost', min: 0, max: 24, default: 0, unit: 'dB' }
    ]
  },
  { 
    id: 'harmonic', 
    title: 'Harmonic Enhancer', 
    icon: '🔥',
    controls: [
      { id: 'lowVibe', label: 'Low Vibe', sublabel: 'Sub Saturation', min: 0, max: 1, default: 0.2 },
      { id: 'midVibe', label: 'Mid Vibe', sublabel: 'Presence', min: 0, max: 1, default: 0.5 },
      { id: 'highVibe', label: 'High Vibe', sublabel: 'Air Texture', min: 0, max: 1, default: 0.3 }
    ]
  },
  { 
    id: 'spatial', 
    title: 'Spatial FX Engine', 
    icon: '✨',
    controls: [
      { id: 'delayTime', label: 'Delay Time', sublabel: 'Time Offset', min: 0, max: 1, default: 0.3, unit: 's' },
      { id: 'delayMix', label: 'Delay Mix', sublabel: 'Wet/Dry', min: 0, max: 1, default: 0.2 },
      { id: 'feedback', label: 'Feedback', sublabel: 'Repeats', min: 0, max: 0.95, default: 0.4 },
      { id: 'width', label: 'Width', sublabel: 'Stereo Spread', min: 0, max: 2, default: 1.0 }
    ]
  },
  { 
    id: 'transient', 
    title: 'Transient Shaper', 
    icon: '🔨',
    controls: [
      { id: 'punch', label: 'Punch', sublabel: 'Attack Boost', min: 0, max: 1, default: 0.5 },
      { id: 'sustain', label: 'Sustain', sublabel: 'Release Tail', min: 0, max: 1, default: 0.4 }
    ]
  },
  { 
    id: 'modulation', 
    title: 'Modulation Engine', 
    icon: '〰️',
    controls: [
      { id: 'phaserRate', label: 'Phaser Rate', sublabel: 'LFO Speed', min: 0.1, max: 10, default: 1.2, unit: 'Hz' },
      { id: 'phaserDepth', label: 'Phaser Depth', sublabel: 'LFO Intensity', min: 0, max: 1, default: 0.4 }
    ]
  },
  { 
    id: 'destruction', 
    title: 'Harmonic Destruction', 
    icon: '💀',
    controls: [
      { id: 'bitcrush', label: 'Bitcrush', sublabel: 'Resolution', min: 0, max: 1, default: 0.1 },
      { id: 'drive', label: 'Drive', sublabel: 'Soft Clip', min: 0, max: 1, default: 0.3 }
    ]
  }
];

export const FXTexturePanel = () => {
  const { audioBuffer } = useAudioStore();
  const dsp = useDSPStore();

  const handleParamChange = (id: string, val: number) => {
    dsp.updateStage('fx', { [id]: val });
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
      <div className="grid grid-cols-2 gap-6 pb-8">
        {MODULES.map(module => (
          <div key={module.id} className="bg-[#0F1420] border border-white/5 rounded-2xl p-6 flex flex-col gap-6 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between z-10">
               <div className="flex items-center gap-3">
                 <span className="text-xl">{module.icon}</span>
                 <span className="text-xs font-black uppercase italic tracking-widest text-[#00FF88] opacity-80">{module.title}</span>
               </div>
            </div>

            <div className={`grid ${module.controls.length > 3 ? 'grid-cols-4' : 'grid-cols-3'} gap-4 items-center justify-items-center`}>
              {module.controls.map(ctrl => (
                <Knob
                  key={ctrl.id}
                  label={ctrl.label}
                  sublabel={ctrl.sublabel}
                  min={ctrl.min}
                  max={ctrl.max}
                  value={dsp.fx[`${module.id}_${ctrl.id}`]}
                  onChange={(val) => handleParamChange(`${module.id}_${ctrl.id}`, val)}
                  color={module.id === 'destruction' ? '#FF4444' : module.id === 'spatial' ? '#44AAFF' : '#00FF88'}
                />
              ))}
            </div>

            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 blur-[80px] -translate-y-16 translate-x-16 pointer-events-none" />
          </div>
        ))}
      </div>
    </div>
  );
};
