export async function applySurgicalElite(
  buffer: AudioBuffer,
  params: { spectralClarity: number; highWidth: number; push: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  await offCtx.audioWorklet.addModule('/spectralProcessor.js');

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  const spectralNode = new AudioWorkletNode(offCtx, 'spectral-processor', {
    parameterData: {
      clarity: params.spectralClarity,
      width: params.highWidth,
      push: params.push
    }
  });

  source.connect(spectralNode);
  spectralNode.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
