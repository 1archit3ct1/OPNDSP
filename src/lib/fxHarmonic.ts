export async function applyHarmonicEnhancer(
  buffer: AudioBuffer,
  params: { lowVibe: number; midVibe: number; highVibe: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // Signal Crossover Filters
  const lowPass = offCtx.createBiquadFilter();
  lowPass.type = 'lowpass';
  lowPass.frequency.value = 300;

  const midPass = offCtx.createBiquadFilter();
  midPass.type = 'bandpass';
  midPass.frequency.value = 2150; // Arithmetic mean between 300 and 4000
  midPass.Q.value = 0.5;

  const highPass = offCtx.createBiquadFilter();
  highPass.type = 'highpass';
  highPass.frequency.value = 4000;

  // WaveShaper Saturation Curve Generator
  function makeDistortionCurve(amount: number) {
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0 ; i < n_samples; ++i ) {
      const x = i * 2 / n_samples - 1;
      // Soft-clipping sigmoid curve
      curve[i] = ( (3 + amount) * x * 20 * deg ) / ( Math.PI + amount * Math.abs(x) );
    }
    return curve;
  }

  const satLow = offCtx.createWaveShaper();
  satLow.curve = makeDistortionCurve(params.lowVibe * 50);
  
  const satMid = offCtx.createWaveShaper();
  satMid.curve = makeDistortionCurve(params.midVibe * 50);

  const satHigh = offCtx.createWaveShaper();
  satHigh.curve = makeDistortionCurve(params.highVibe * 50);

  const finalGain = offCtx.createGain();

  // Routing
  source.connect(lowPass);
  lowPass.connect(satLow);
  satLow.connect(finalGain);

  source.connect(midPass);
  midPass.connect(satMid);
  satMid.connect(finalGain);

  source.connect(highPass);
  highPass.connect(satHigh);
  satHigh.connect(finalGain);

  finalGain.connect(offCtx.destination);
  
  source.start(0);
  return await offCtx.startRendering();
}
