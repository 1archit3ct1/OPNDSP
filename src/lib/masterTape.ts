export async function applyTape(
  buffer: AudioBuffer,
  params: { tapeDrive: number; fluxDensity: number; tapeHiss: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // 1. Tape Drive / Flux Saturation
  const tapeSat = offCtx.createWaveShaper();
  const n = 44100;
  const curve = new Float32Array(n);
  for (let i = 0 ; i < n; ++i ) {
    const x = i * 2 / n - 1;
    // S-curve for tape saturation
    curve[i] = Math.tanh(x * (1 + params.tapeDrive * 3) * (0.5 + params.fluxDensity));
  }
  tapeSat.curve = curve;

  // 2. Tape Hiss (White Noise)
  const noiseBuffer = offCtx.createBuffer(1, buffer.length, buffer.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) {
    noiseData[i] = (Math.random() * 2 - 1) * params.tapeHiss;
  }
  
  const noiseSource = offCtx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;

  const hissFilter = offCtx.createBiquadFilter();
  hissFilter.type = 'bandpass';
  hissFilter.frequency.value = 5000; // Centered around 5kHz
  hissFilter.Q.value = 0.7;

  // Main Mix
  const finalMix = offCtx.createGain();

  source.connect(tapeSat);
  tapeSat.connect(finalMix);
  
  noiseSource.connect(hissFilter);
  hissFilter.connect(finalMix);

  finalMix.connect(offCtx.destination);
  
  source.start(0);
  noiseSource.start(0);
  return await offCtx.startRendering();
}
