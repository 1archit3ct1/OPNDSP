export async function applyTransient(
  buffer: AudioBuffer,
  params: { punch: number; sustain: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  await offCtx.audioWorklet.addModule('/transientProcessor.js');

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  const transientNode = new AudioWorkletNode(offCtx, 'transient-processor', {
    parameterData: {
      punch: params.punch,
      sustain: params.sustain
    }
  });

  source.connect(transientNode);
  transientNode.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
