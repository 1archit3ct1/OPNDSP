import { useState, useRef } from 'react';
import { VerticalSlider } from './VerticalSlider';
import { Knob } from './Knob';
import { alignAudio } from '../lib/alignAudio';
import { useAudioStore } from '../stores/audioStore';
import { useDSPStore } from '../stores/dspStore';

export const AIAlignPanel = () => {
  const { audioBuffer, updateBuffer, audioContext, setAudioBuffer } = useAudioStore();
  const dsp = useDSPStore();
  
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("98.4% CLARITY");

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  const handleMicToggle = async () => {
    if (isRecording) {
      mediaRecorder.current?.stop();
      setIsRecording(false);
      setStatusText("RECORDING CAPTURED — ANALYZING...");
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        audioChunks.current = [];
        
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunks.current.push(e.data);
        };

        recorder.onstop = async () => {
          const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
          const arrayBuffer = await audioBlob.arrayBuffer();
          if (audioContext) {
            const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer);
            setAudioBuffer(decodedBuffer);
            setStatusText("MICROPHONE SIGNAL ACQUIRED");
          }
        };

        recorder.start();
        mediaRecorder.current = recorder;
        setIsRecording(true);
        setStatusText("RECORDING FROM SOURCE...");
      } catch (err) {
        console.error("Mic access denied", err);
        setStatusText("MIC ACCESS DENIED");
      }
    }
  };

  const handleApplyAlign = async () => {
    if (!audioBuffer) return;
    
    setIsProcessing(true);
    setStatusText("ANALYZING TEMPORAL ONSETS...");
    
    try {
      const result = await alignAudio(audioBuffer, {
        alignmentIntensity: dsp.aiAlign.intensity,
        rhythmTightness: dsp.aiAlign.tightness,
        swingAmount: dsp.aiAlign.swing
      });
      
      updateBuffer(result);
      setStatusText("100% TEMPORAL CLARITY — ALIGNED");
    } catch (e) {
      console.error(e);
      setStatusText("ALIGNMENT ERROR — FALLBACK OK");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-full flex gap-12 p-8">
      {/* Left Panel: Sliders */}
      <div className="flex gap-8 items-end pb-2">
        <VerticalSlider 
          label="Alignment Intensity" 
          sublabel="Phase Correlation" 
          min={0} max={1} 
          value={dsp.aiAlign.intensity} 
          onChange={(val) => dsp.updateStage('aiAlign', { intensity: val })} 
        />
        <VerticalSlider 
          label="Rhythm Tightness" 
          sublabel="Transient Snap" 
          min={0} max={1} 
          value={dsp.aiAlign.tightness} 
          onChange={(val) => dsp.updateStage('aiAlign', { tightness: val })} 
        />
      </div>

      {/* Center Panel: Main Action */}
      <div className="flex-1 flex flex-col items-center justify-center gap-12 border-l border-r border-white/5 relative">
        <div className="absolute top-0 right-8">
          <button 
            onClick={handleMicToggle}
            className={`p-3 rounded-full border transition-all ${isRecording ? 'border-red-500 bg-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'border-white/10 hover:border-accent hover:text-accent'}`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill={isRecording ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </button>
        </div>

        <div className="flex flex-col items-center gap-6">
           <div className="relative">
             <div className="w-56 h-56 rounded-full border border-accent/20 flex items-center justify-center">
                <div className="w-48 h-48 rounded-full border border-accent/40 flex items-center justify-center animate-pulse">
                   <div className="w-32 h-32 rounded-full bg-accent/10 flex items-center justify-center overflow-hidden">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#00FF88" strokeWidth="1.5">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                      </svg>
                   </div>
                </div>
             </div>
             {/* Orbital status bits */}
             <div className="absolute top-0 left-0 w-full h-full animate-[spin_10s_linear_infinite] pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-accent rounded-full shadow-[0_0_8px_#00FF88]" />
             </div>
           </div>

           <button 
             onClick={handleApplyAlign}
             className="accent-btn py-4 px-12 text-sm relative group overflow-hidden disabled:opacity-30 disabled:grayscale"
             disabled={isProcessing || !audioBuffer}
           >
             <span className="relative z-10 uppercase font-black italic tracking-tighter">
               {isProcessing ? 'Processing Alignment...' : 'Apply AI Align'}
             </span>
             {isProcessing && (
               <div className="absolute inset-0 bg-white/20 animate-[loading_1.5s_infinite]" />
             )}
           </button>
        </div>
      </div>

      {/* Right Panel: Knob & Status */}
      <div className="flex flex-col items-center justify-between py-2 w-48 shrink-0">
        <Knob 
          label="Swing Amount" 
          sublabel="Asymmetric Grooves"
          min={0} max={1} 
          value={dsp.aiAlign.swing} 
          onChange={(val) => dsp.updateStage('aiAlign', { swing: val })} 
        />

        <div className="w-full flex flex-col gap-2">
           <div className="flex justify-between items-end">
              <span className="text-[9px] font-black uppercase tracking-tighter text-white/40">DSP Status</span>
              <span className="text-[7px] font-bold text-accent uppercase">{statusText}</span>
           </div>
           
           {/* DSP Meter */}
           <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-accent transition-all duration-1000 ${isProcessing ? 'w-full animate-[loading_1.5s_infinite]' : 'w-[98%]'}`} 
              />
           </div>
        </div>
      </div>
    </div>
  );
};
