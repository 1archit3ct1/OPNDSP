export async function applyGlueBus(
  buffer: AudioBuffer,
  params: { threshold: number; ratio: number; autoRelease: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  const glue = offCtx.createDynamicsCompressor();
  glue.threshold.value = params.threshold;
  glue.ratio.value = params.ratio;
  glue.attack.value = 0.03; // Fixed slow attack 30ms
  glue.release.value = params.autoRelease; // Map 0.01-1 to autoRelease range
  glue.knee.value = 10; // Soft knee

  source.connect(glue);
  glue.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
