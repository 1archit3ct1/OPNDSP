import { useAudioStore } from '../stores/audioStore';
import { useDSPStore } from '../stores/dspStore';
import { Knob } from './Knob';

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SCALES = ['Major', 'Minor', 'Chromatic', 'Pentatonic'];

export const AutoTunePanel = () => {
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
    <div className="h-full flex flex-col p-8 gap-12">
      {/* Top Section: Key & Scale */}
      <div className="flex items-center justify-between border-b border-white/5 pb-8">
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#00FF88]">Root Key Core</span>
          <div className="flex gap-1">
            {NOTES.map(note => (
              <button
                key={note}
                onClick={() => dsp.updateStage('autoTune', { key: note })}
                className={`w-10 h-10 flex items-center justify-center rounded-sm border font-black text-xs transition-all ${dsp.autoTune.key === note ? 'bg-accent/20 border-accent text-accent shadow-[0_0_15px_#00FF88/30]' : 'border-white/10 text-white/40 hover:border-white/20'}`}
              >
                {note}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 items-end">
          <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Reference Scale</span>
          <select 
            value={dsp.autoTune.scale}
            onChange={(e) => dsp.updateStage('autoTune', { scale: e.target.value })}
            className="bg-black/40 border border-white/10 rounded px-4 py-2 text-xs font-black uppercase tracking-widest text-white outline-none hover:border-white/20 transition-colors"
          >
            {SCALES.map(scale => (
              <option key={scale} value={scale}>{scale}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Area: Control Knobs */}
      <div className="flex-1 flex items-center justify-center">
        <div className="flex gap-16 backdrop-blur-xl bg-white/[0.02] border border-white/5 p-12 rounded-2xl shadow-2xl relative overflow-hidden group">
          <Knob 
            label="Retune Speed" 
            sublabel="Correction Attack"
            min={20} max={500} 
            value={dsp.autoTune.retuneSpeed} 
            onChange={(val) => dsp.updateStage('autoTune', { retuneSpeed: val })} 
            color="#00FF88"
          />
          <Knob 
            label="Humanize" 
            sublabel="Natural Decay"
            min={0} max={1} 
            value={dsp.autoTune.humanize} 
            onChange={(val) => dsp.updateStage('autoTune', { humanize: val })} 
            color="#FF0088"
          />
          <Knob 
            label="Formant Shift" 
            sublabel="Gender+Character"
            min={-1} max={1} 
            value={dsp.autoTune.formantShift} 
            onChange={(val) => dsp.updateStage('autoTune', { formantShift: val })} 
            color="#0088FF"
          />
          <Knob 
            label="Vibrato" 
            sublabel="Synthetic Modulation"
            min={0} max={1} 
            value={dsp.autoTune.vibrato} 
            onChange={(val) => dsp.updateStage('autoTune', { vibrato: val })} 
            color="#FFCC00"
          />
        </div>
      </div>
    </div>
  );
};
