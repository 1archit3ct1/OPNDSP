export async function applyModulation(
  buffer: AudioBuffer,
  params: { phaserRate: number; phaserDepth: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // Phaser Chain (4 AllPass Filters)
  let lastNode: AudioNode = source;
  const filters: BiquadFilterNode[] = [];
  
  for (let i = 0; i < 4; i++) {
    const filter = offCtx.createBiquadFilter();
    filter.type = 'allpass';
    filter.frequency.value = 1000 + (i * 500);
    filter.Q.value = 1.0;
    lastNode.connect(filter);
    lastNode = filter;
    filters.push(filter);
  }

  // LFO Modulation
  const lfo = offCtx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = params.phaserRate;

  const depthGain = offCtx.createGain();
  depthGain.gain.value = params.phaserDepth * 800; // Modulate freq by up to 800Hz

  lfo.connect(depthGain);
  
  filters.forEach(filter => {
    depthGain.connect(filter.frequency);
  });

  const finalMix = offCtx.createGain();
  source.connect(finalMix);
  lastNode.connect(finalMix);

  finalMix.connect(offCtx.destination);
  
  lfo.start(0);
  source.start(0);
  return await offCtx.startRendering();
}
