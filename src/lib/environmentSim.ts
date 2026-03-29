export async function applyEnvironment(
  buffer: AudioBuffer,
  preset: string,
  wetDry: number
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // 1. Generate Algorithmic Impulse Response (IR)
  const irDuration = preset === 'hall' ? 1.5 : preset === 'car' ? 0.3 : preset === 'park' ? 0.1 : 0.08;
  const irBuffer = offCtx.createBuffer(2, offCtx.sampleRate * irDuration, offCtx.sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = irBuffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
        // Exponential decay white noise
        const decay = Math.exp(-i / (offCtx.sampleRate * (irDuration / 5)));
        data[i] = (Math.random() * 2 - 1) * decay;
        
        // Preset-specific coloration
        if (preset === 'car') {
            // Low-pass filtering (simulated)
            if (i > 0) data[i] = data[i] * 0.4 + data[i-1] * 0.6;
        } else if (preset === 'hall') {
            // Slight low-mid resonance
            data[i] *= 1 + 0.2 * Math.sin(i * 0.01);
        }
    }
  }

  // 2. Convolution Stage
  const convolver = offCtx.createConvolver();
  convolver.buffer = irBuffer;

  const dryGain = offCtx.createGain();
  const wetGain = offCtx.createGain();

  dryGain.gain.value = 1 - wetDry;
  wetGain.gain.value = wetDry;

  source.connect(dryGain);
  source.connect(convolver);
  convolver.connect(wetGain);

  dryGain.connect(offCtx.destination);
  wetGain.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
