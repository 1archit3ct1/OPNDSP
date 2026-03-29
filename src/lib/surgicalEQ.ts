const BANDS = [80, 100, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 8000, 16000];

export function applyEQ(
  audioContext: AudioContext | OfflineAudioContext,
  sourceNode: AudioNode,
  gains: number[]
): AudioNode {
  let lastNode = sourceNode;

  BANDS.forEach((freq, i) => {
    const filter = audioContext.createBiquadFilter();
    filter.type = 'peaking';
    filter.frequency.value = freq;
    filter.Q.value = 4.0;
    filter.gain.value = gains[i] || 0;
    
    lastNode.connect(filter);
    lastNode = filter;
  });

  return lastNode;
}

export async function renderEQ(
  buffer: AudioBuffer,
  gains: number[]
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  const eqOutput = applyEQ(offCtx, source, gains);
  eqOutput.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
