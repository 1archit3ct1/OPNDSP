export async function applyMagic3(
  buffer: AudioBuffer,
  params: { tubeWarmth: number; airGlow: number; peakTamer: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // 1. Tube Warmth (Asymmetric Soft Clip)
  const tubeSat = offCtx.createWaveShaper();
  const n_samples = 44100;
  const curve = new Float32Array(n_samples);
  for (let i = 0 ; i < n_samples; ++i ) {
    const x = i * 2 / n_samples - 1;
    // Asymmetric curve for even harmonics
    curve[i] = x > 0 
      ? Math.tanh(x * (1 + params.tubeWarmth * 2)) 
      : Math.tanh(x * (1 + params.tubeWarmth * 0.5));
  }
  tubeSat.curve = curve;

  // 2. Air Glow (High Shelf at 12kHz)
  const airShelf = offCtx.createBiquadFilter();
  airShelf.type = 'highshelf';
  airShelf.frequency.value = 12000;
  airShelf.gain.value = params.airGlow * 6; // Up to 6dB boost

  // 3. Peak Tamer (Dynamics Compressor for micro-transients)
  const peakTamer = offCtx.createDynamicsCompressor();
  peakTamer.threshold.value = -10 * params.peakTamer;
  peakTamer.ratio.value = 20;
  peakTamer.attack.value = 0.001; // Fast attack
  peakTamer.release.value = 0.05;

  source.connect(tubeSat);
  tubeSat.connect(airShelf);
  airShelf.connect(peakTamer);
  peakTamer.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
