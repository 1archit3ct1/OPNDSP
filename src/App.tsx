import { useState, useRef } from 'react';
import { useAudioStore } from './stores/audioStore';
import { useDSPStore } from './stores/dspStore';
import { WaveformDisplay } from './components/WaveformDisplay';
import { AIAlignPanel } from './components/AIAlignPanel';
import { AutoTunePanel } from './components/AutoTunePanel';
import { SurgicalEQPanel } from './components/SurgicalEQPanel';
import { FXTexturePanel } from './components/FXTexturePanel';
import { EliteMasteringPanel } from './components/EliteMasteringPanel';
import { EnvironmentPanel } from './components/EnvironmentPanel';

import { alignAudio } from './lib/alignAudio';
import { processAutotune } from './lib/pitchCorrect';
import { renderEQ } from './lib/surgicalEQ';
import { processFXChain } from './lib/fxChain';
import { processMasterChain } from './lib/masterChain';
import { applyEnvironment } from './lib/environmentSim';

const TABS = [
  '1. AI Align',
  '2. Auto-Tune',
  '3. Surgical EQ',
  '4. FX/Texture',
  '5. Elite Mastering',
  '6. Environment'
];

function App() {
  const [activeTab, setActiveTab] = useState(0);
  const { audioBuffer, loadFile, isPlaying, play, stop, updateBuffer } = useAudioStore();
  const dsp = useDSPStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [isRendering, setIsRendering] = useState(false);

  const handleRenderMaster = async () => {
    if (!audioBuffer) return;
    setIsRendering(true);
    
    try {
      console.log("[Mastering] Starting full pipeline render...");
      
      // Stage 1: AI Align
      let output = await alignAudio(audioBuffer, {
        alignmentIntensity: dsp.aiAlign.intensity,
        rhythmTightness: dsp.aiAlign.tightness,
        swingAmount: dsp.aiAlign.swing
      });

      // Stage 2: Auto-Tune
      output = await processAutotune(output, dsp.autoTune);

      // Stage 3: Surgical EQ
      output = await renderEQ(output, dsp.surgicalEQ.gains);

      // Stage 4: FX Chain
      output = await processFXChain(output, dsp.fx);

      // Stage 5: Elite Mastering
      output = await processMasterChain(output, dsp.mastering);

      // Stage 6: Environment
      output = await applyEnvironment(output, dsp.environment.preset, dsp.environment.wetDry);

      updateBuffer(output);
      console.log("[Mastering] Global render complete.");
    } catch (e) {
      console.error("Mastering Pipeline Error", e);
    } finally {
      setIsRendering(false);
    }
  };

  const handleTabChange = async (newTab: number) => {
    // Stage 2 Auto-Tune Exit Logic
    if (activeTab === 1 && audioBuffer) {
      console.log("[Auto-Tune] Tab exit: processing...");
      const result = await processAutotune(audioBuffer, dsp.autoTune);
      updateBuffer(result);
    }
    setActiveTab(newTab);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      await loadFile(file);
    }
  };

  const togglePlayback = () => {
    if (isPlaying) {
      stop();
    } else {
      play();
    }
  };

  const masterTimeDisplay = audioBuffer 
    ? `${formatTime(0)} / ${formatTime(audioBuffer.duration)}` 
    : "00:00 / 00:00";

  return (
    <div className="flex flex-col h-screen select-none">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".wav,.mp3,.flac" 
        className="hidden" 
      />

      {/* Top Nav Bar */}
      <nav className="h-16 flex items-center justify-between px-6 border-b border-white/10 bg-background z-50">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
          {TABS.map((tab, idx) => (
            <button
              key={tab}
              onClick={() => handleTabChange(idx)}
              className={`nav-tab ${activeTab === idx ? 'active' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div className="flex items-center gap-2">
            <button 
              onClick={togglePlayback}
              className="transport-btn disabled:opacity-30"
              disabled={!audioBuffer}
            >
              {isPlaying ? (
                <div className="w-4 h-4 bg-accent rounded-sm shadow-[0_0_12px_#00FF88]" />
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M6 4L16 10L6 16V4Z" fill="white" />
                </svg>
              )}
            </button>
            <div className="font-mono text-sm tracking-widest text-[#00FF88]/80 text-right w-32">
              {masterTimeDisplay}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end gap-0.5 mr-2">
               <span className="text-[8px] uppercase font-bold text-white/30 truncate max-w-[100px]">
                 {fileName || "NO SIGNAL"}
               </span>
               <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-[10px] font-black uppercase text-white/50 hover:text-white transition-colors tracking-tighter"
               >
                 LOAD
               </button>
            </div>

            <div className="flex gap-2">
               <button 
                onClick={dsp.savePresets}
                className="text-[9px] font-black uppercase border border-white/10 px-3 py-2 rounded-sm hover:border-accent hover:text-accent transition-all"
               >
                 SAVE PRESET
               </button>
               <button 
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = '.json';
                  input.onchange = async (e: any) => {
                    const file = e.target.files[0];
                    if (file) {
                      const text = await file.text();
                      dsp.loadPresets(JSON.parse(text));
                    }
                  };
                  input.click();
                }}
                className="text-[9px] font-black uppercase border border-white/10 px-3 py-2 rounded-sm hover:border-accent hover:text-accent transition-all"
               >
                 LOAD PRESET
               </button>
            </div>

            <button 
              onClick={handleRenderMaster}
              className="accent-btn disabled:opacity-30 group relative overflow-hidden" 
              disabled={!audioBuffer || isRendering}
            >
              <span className="relative z-10">
                {isRendering ? 'RENDERING...' : 'RENDER MASTER'}
              </span>
              {isRendering && (
                <div className="absolute inset-0 bg-white/20 animate-[loading_1.5s_infinite]" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {activeTab === 0 ? <AIAlignPanel /> :
         activeTab === 1 ? <AutoTunePanel /> :
         activeTab === 2 ? <SurgicalEQPanel /> :
         activeTab === 3 ? <FXTexturePanel /> :
         activeTab === 4 ? <EliteMasteringPanel /> :
         activeTab === 5 ? <EnvironmentPanel /> :
         <div className="h-full flex flex-col gap-6 p-8" />}
      </main>
      
      {/* Waveform Panel */}
      <WaveformDisplay />
    </div>
  );
}

export default App;
