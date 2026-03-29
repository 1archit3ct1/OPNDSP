import { applyMagic3 } from './masterMagic3';
import { applySurgicalElite } from './masterSurgicalElite';
import { applyGlueBus } from './masterGlueBus';
import { applyTape } from './masterTape';
import { applyMultiband } from './masterMultiband';
import { applyImager } from './masterImager';
import { applyLimiter } from './masterLimiter';

export async function processMasterChain(
  buffer: AudioBuffer,
  params: Record<string, number>
): Promise<AudioBuffer> {
  let result = buffer;

  // 1. Magic 3
  result = await applyMagic3(result, {
    tubeWarmth: params.magic3_tubeWarmth,
    airGlow: params.magic3_airGlow,
    peakTamer: params.magic3_peakTamer
  });

  // 2. Surgical Elite
  result = await applySurgicalElite(result, {
    spectralClarity: params.surgicalElite_spectralClarity,
    highWidth: params.surgicalElite_highWidth,
    push: params.surgicalElite_push
  });

  // 3. Glue Bus
  result = await applyGlueBus(result, {
    threshold: params.glueBus_threshold,
    ratio: params.glueBus_ratio,
    autoRelease: params.glueBus_autoRelease
  });

  // 4. Tape
  result = await applyTape(result, {
    tapeDrive: params.tape_tapeDrive,
    fluxDensity: params.tape_fluxDensity,
    tapeHiss: params.tape_tapeHiss
  });

  // 5. Multiband
  result = await applyMultiband(result, {
    lowGain: params.multiband_lowGain,
    midGain: params.multiband_midGain,
    highGain: params.multiband_highGain
  });

  // 6. Imager
  result = await applyImager(result, {
    rotation: params.imager_rotation,
    asymmetry: params.imager_asymmetry
  });

  // 7. Limiter
  result = await applyLimiter(result, {
    ceiling: params.limiter_ceiling
  });

  return result;
}
