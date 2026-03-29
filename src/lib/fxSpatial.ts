export async function applySpatial(
  buffer: AudioBuffer,
  params: { delayTime: number; delayMix: number; feedback: number; width: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // Delay Module
  const delayNode = offCtx.createDelay(1.0);
  delayNode.delayTime.value = params.delayTime;

  const feedbackGain = offCtx.createGain();
  feedbackGain.gain.value = Math.min(0.95, params.feedback);

  const mixGain = offCtx.createGain();
  mixGain.gain.value = params.delayMix;

  // Feedback loop
  delayNode.connect(feedbackGain);
  feedbackGain.connect(delayNode);

  // Parallel path: Original + Delay-processed
  source.connect(delayNode);
  delayNode.connect(mixGain);

  const summer = offCtx.createGain();
  source.connect(summer);
  mixGain.connect(summer);

  // Stereo Width Expansion (Mid-Side inspired)
  const splitter = offCtx.createChannelSplitter(2);
  const merger = offCtx.createChannelMerger(2);

  summer.connect(splitter);
  
  const midL = offCtx.createGain();
  const midR = offCtx.createGain();
  const sideL = offCtx.createGain();
  const sideR = offCtx.createGain();

  // Width mapping: 1 is neutral, 2 is maximum width
  const midGain = Math.min(1.0, 2 - params.width);
  const sideGain = params.width;

  splitter.connect(midL, 0); 
  splitter.connect(midR, 1);
  splitter.connect(sideL, 0);
  splitter.connect(sideR, 1);

  midL.gain.value = midGain;
  midR.gain.value = midGain;
  sideL.gain.value = sideGain;
  sideR.gain.value = -sideGain; // Invert side to increase decorrelation

  midL.connect(merger, 0, 0);
  midR.connect(merger, 0, 1);
  sideL.connect(merger, 0, 0);
  sideR.connect(merger, 0, 1);

  merger.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
