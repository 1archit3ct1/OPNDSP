import { useAudioStore } from '../stores/audioStore';
import { useDSPStore } from '../stores/dspStore';

const ENVIRONMENTS = [
  { id: 'studio', title: 'Studio Monitors', icon: '🎧', description: 'Neutral, clean monitoring environment.', complexity: 1 },
  { id: 'car', title: 'Compact Car', icon: '🚗', description: 'Small enclosed space with upholstery absorption.', complexity: 2 },
  { id: 'hall', title: 'Large Hallway', icon: '🏛️', description: 'Resonant, reflective stone corridor.', complexity: 3 },
  { id: 'park', title: 'Outdoor Park', icon: '🌳', description: 'Open air with distant boundary reflections.', complexity: 4 }
];

export const EnvironmentPanel = () => {
  const { audioBuffer } = useAudioStore();
  const dsp = useDSPStore();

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
      <div className="grid grid-cols-4 gap-6">
        {ENVIRONMENTS.map(env => (
          <button
            key={env.id}
            onClick={() => dsp.updateStage('environment', { preset: env.id })}
            className={`flex flex-col gap-6 p-8 rounded-2xl border transition-all text-left relative overflow-hidden group ${dsp.environment.preset === env.id ? 'bg-accent/10 border-accent shadow-[0_0_30px_rgba(0,255,136,0.1)]' : 'bg-[#0F1420] border-white/5 hover:border-white/10'}`}
          >
            <div className="flex items-center justify-between z-10">
               <span className="text-3xl">{env.icon}</span>
               <div className="flex gap-0.5">
                 {[...Array(4)].map((_, i) => (
                   <div key={i} className={`w-1 h-3 rounded-full ${i < env.complexity ? (dsp.environment.preset === env.id ? 'bg-accent' : 'bg-white/40') : 'bg-white/5'}`} />
                 ))}
               </div>
            </div>

            <div className="flex flex-col gap-2 z-10">
               <span className={`text-xs font-black uppercase tracking-widest ${dsp.environment.preset === env.id ? 'text-accent' : 'text-white/60'}`}>{env.title}</span>
               <p className="text-[10px] text-white/30 font-medium leading-relaxed">{env.description}</p>
            </div>
            {dsp.environment.preset === env.id && (
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none" />
            )}
          </button>
        ))}
      </div>

      <div className="mt-auto bg-[#0F1420] border border-white/5 rounded-2xl p-6 flex items-center gap-6">
         <div className="p-3 bg-accent/10 rounded-lg">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00FF88" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
         </div>
         <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.05em] leading-relaxed">
           Environment simulation uses a custom algorithmic spatial engine to generate real-time impulse responses.
           <br />
           <span className="text-accent/40 italic">DSP Signal Path: Master Out {'>'} Convolution {'>'} Environment Simulation Active.</span>
         </p>
      </div>
    </div>
  );
};
