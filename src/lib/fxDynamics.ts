export async function applyDynamics(
  buffer: AudioBuffer,
  params: { threshold: number; ratio: number; attack: number; makeup: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  const compressor = offCtx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(params.threshold, 0);
  compressor.ratio.setValueAtTime(params.ratio, 0);
  compressor.attack.setValueAtTime(params.attack / 1000, 0); // Convert ms to s
  compressor.knee.setValueAtTime(12, 0);

  const gain = offCtx.createGain();
  // Simple dB to linear formula for makeup gain
  const gainValue = Math.pow(10, params.makeup / 20);
  gain.gain.setValueAtTime(gainValue, 0);

  source.connect(compressor);
  compressor.connect(gain);
  gain.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
