import { create } from 'zustand';

interface DSPState {
  // Stage 1: AI Align
  aiAlign: {
    intensity: number;
    tightness: number;
    swing: number;
  };
  // Stage 2: Auto-Tune
  autoTune: {
    key: string;
    scale: string;
    retuneSpeed: number;
    humanize: number;
    formantShift: number;
    vibrato: number;
  };
  // Stage 3: Surgical EQ
  surgicalEQ: {
    gains: number[];
  };
  // Stage 4: FX
  fx: Record<string, number>;
  // Stage 5: Mastering
  mastering: Record<string, number>;
  // Stage 6: Environment
  environment: {
    preset: string;
    wetDry: number;
  };
  
  // Actions
  updateStage: (stage: string, params: any) => void;
  savePresets: () => void;
  loadPresets: (presets: any) => void;
}

export const useDSPStore = create<DSPState>((set, get) => ({
  aiAlign: { intensity: 0.8, tightness: 0.7, swing: 0.8 },
  autoTune: { key: 'C', scale: 'Major', retuneSpeed: 20, humanize: 0.1, formantShift: 0.05, vibrato: 0.0 },
  surgicalEQ: { gains: new Array(19).fill(0) },
  fx: {
    dynamics_threshold: -20, dynamics_ratio: 4, dynamics_attack: 20, dynamics_makeup: 0,
    harmonic_lowVibe: 0.2, harmonic_midVibe: 0.5, harmonic_highVibe: 0.3,
    spatial_delayTime: 0.3, spatial_delayMix: 0.2, spatial_feedback: 0.4, spatial_width: 1.0,
    transient_punch: 0.5, transient_sustain: 0.4,
    modulation_phaserRate: 1.2, modulation_phaserDepth: 0.4,
    destruction_bitcrush: 0.1, destruction_drive: 0.3
  },
  mastering: {
    magic3_tubeWarmth: 0.4, magic3_airGlow: 0.3, magic3_peakTamer: 0.5,
    surgicalElite_spectralClarity: 0.2, surgicalElite_highWidth: 1.0, surgicalElite_push: 0.3,
    glueBus_threshold: -12, glueBus_ratio: 2, glueBus_autoRelease: 0.1,
    tape_tapeDrive: 0.3, tape_fluxDensity: 0.5, tape_tapeHiss: 0.01,
    multiband_lowGain: 1.0, multiband_midGain: 1.0, multiband_highGain: 1.0,
    imager_rotation: 0, imager_asymmetry: 0,
    limiter_ceiling: -0.1
  },
  environment: { preset: 'studio', wetDry: 0.2 },

  updateStage: (stage, params) => set((state) => ({ 
    [stage]: { ...(state as any)[stage], ...params } 
  })),

  savePresets: () => {
    const data = get();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `envcore-preset-${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  loadPresets: (presets) => set((state) => ({ ...state, ...presets }))
}));
