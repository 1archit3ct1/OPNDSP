export async function applyMultiband(
  buffer: AudioBuffer,
  params: { lowGain: number; midGain: number; highGain: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // 1. Low Band (L-R Crossover at 250Hz)
  const lowPass1 = offCtx.createBiquadFilter();
  lowPass1.type = 'lowpass';
  lowPass1.frequency.value = 250;
  lowPass1.Q.value = 0.707; // Butterworth/LR component

  const lowGain = offCtx.createGain();
  lowGain.gain.value = params.lowGain;

  // 2. High Band (L-R Crossover at 4kHz)
  const highPass1 = offCtx.createBiquadFilter();
  highPass1.type = 'highpass';
  highPass1.frequency.value = 4000;
  highPass1.Q.value = 0.707;

  const highGain = offCtx.createGain();
  highGain.gain.value = params.highGain;

  // 3. Mid Band (Bandpass between 250 and 4kHz)
  const midPass1 = offCtx.createBiquadFilter();
  midPass1.type = 'bandpass';
  midPass1.frequency.value = 1000; // Logarithmic center
  midPass1.Q.value = 0.5;

  const midGain = offCtx.createGain();
  midGain.gain.value = params.midGain;

  const finalSum = offCtx.createGain();

  source.connect(lowPass1);
  lowPass1.connect(lowGain);
  lowGain.connect(finalSum);

  source.connect(midPass1);
  midPass1.connect(midGain);
  midGain.connect(finalSum);

  source.connect(highPass1);
  highPass1.connect(highGain);
  highGain.connect(finalSum);

  finalSum.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
