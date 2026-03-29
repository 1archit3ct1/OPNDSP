import { applyDynamics } from './fxDynamics';
import { applyHarmonicEnhancer } from './fxHarmonic';
import { applySpatial } from './fxSpatial';
import { applyTransient } from './fxTransient';
import { applyModulation } from './fxModulation';
import { applyDestruction } from './fxDestruction';

export async function processFXChain(
  buffer: AudioBuffer,
  params: Record<string, number>
): Promise<AudioBuffer> {
  let result = buffer;

  // 1. Dynamics
  result = await applyDynamics(result, {
    threshold: params.dynamics_threshold,
    ratio: params.dynamics_ratio,
    attack: params.dynamics_attack,
    makeup: params.dynamics_makeup
  });

  // 2. Harmonic Enhancer
  result = await applyHarmonicEnhancer(result, {
    lowVibe: params.harmonic_lowVibe,
    midVibe: params.harmonic_midVibe,
    highVibe: params.harmonic_highVibe
  });

  // 3. Spatial
  result = await applySpatial(result, {
    delayTime: params.spatial_delayTime,
    delayMix: params.spatial_delayMix,
    feedback: params.spatial_feedback,
    width: params.spatial_width
  });

  // 4. Transient
  result = await applyTransient(result, {
    punch: params.transient_punch,
    sustain: params.transient_sustain
  });

  // 5. Modulation
  result = await applyModulation(result, {
    phaserRate: params.modulation_phaserRate,
    phaserDepth: params.modulation_phaserDepth
  });

  // 6. Destruction
  result = await applyDestruction(result, {
    bitcrush: params.destruction_bitcrush,
    drive: params.destruction_drive
  });

  return result;
}
