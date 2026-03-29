import { create } from 'zustand';

interface AudioState {
  audioContext: AudioContext | null;
  audioBuffer: AudioBuffer | null;
  currentStageBuffer: AudioBuffer | null;
  isPlaying: boolean;
  masterTime: number;
  sourceNode: AudioBufferSourceNode | null;
  
  // Actions
  play: () => void;
  stop: () => void;
  setAudioContext: (ctx: AudioContext) => void;
  setAudioBuffer: (buffer: AudioBuffer) => void;
  setCurrentStageBuffer: (buffer: AudioBuffer) => void;
  setIsPlaying: (playing: boolean) => void;
  setMasterTime: (time: number) => void;
  
  // Logic
  loadFile: (file: File) => Promise<void>;
  updateBuffer: (buffer: AudioBuffer) => void;
}

export const useAudioStore = create<AudioState>((set, get) => ({
  audioContext: null,
  audioBuffer: null,
  currentStageBuffer: null,
  isPlaying: false,
  masterTime: 0,
  sourceNode: null,

  setAudioContext: (ctx) => set({ audioContext: ctx }),
  setAudioBuffer: (buffer) => set({ audioBuffer: buffer, masterTime: buffer.duration }),
  setCurrentStageBuffer: (buffer) => set({ currentStageBuffer: buffer }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setMasterTime: (time) => set({ masterTime: time }),

  loadFile: async (file: File) => {
    let ctx = get().audioContext;
    if (!ctx) {
      ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      set({ audioContext: ctx });
    }

    const arrayBuffer = await file.arrayBuffer();
    const decodedBuffer = await ctx.decodeAudioData(arrayBuffer);
    
    set({ 
      audioBuffer: decodedBuffer, 
      currentStageBuffer: decodedBuffer, // Initialize current stage with original
      masterTime: decodedBuffer.duration 
    });
  },

  updateBuffer: (buffer: AudioBuffer) => {
    set({ currentStageBuffer: buffer });
  },

  play: () => {
    const { audioContext, currentStageBuffer, audioBuffer, isPlaying } = get();
    if (!audioContext || isPlaying) return;

    const bufferToPlay = currentStageBuffer || audioBuffer;
    if (!bufferToPlay) return;

    const source = audioContext.createBufferSource();
    source.buffer = bufferToPlay;
    source.connect(audioContext.destination);
    
    source.onended = () => {
      set({ isPlaying: false, sourceNode: null });
    };

    source.start(0);
    set({ isPlaying: true, sourceNode: source });
  },

  stop: () => {
    const { sourceNode, isPlaying } = get();
    if (isPlaying && sourceNode) {
      sourceNode.stop();
      set({ isPlaying: false, sourceNode: null });
    }
  }
}));
