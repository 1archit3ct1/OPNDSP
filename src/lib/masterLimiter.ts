import { encode } from 'wav-encoder';

export async function applyLimiter(
  buffer: AudioBuffer,
  params: { ceiling: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // True Peak Limiter (Brickwall) 
  const limiter = offCtx.createDynamicsCompressor();
  limiter.threshold.value = params.ceiling;
  limiter.ratio.value = 20; // Hard ratio
  limiter.attack.value = 0.0001; // Instant attack
  limiter.release.value = 0.05;
  limiter.knee.value = 0; // Hard knee

  const outputGain = offCtx.createGain();
  outputGain.gain.value = 1.0; 

  source.connect(limiter);
  limiter.connect(outputGain);
  outputGain.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}

export async function exportHQ(buffer: AudioBuffer): Promise<void> {
  const wavData = {
    sampleRate: buffer.sampleRate,
    channelData: [
      buffer.getChannelData(0),
      buffer.getChannelData(1)
    ]
  };

  const wavArrayBuffer = await encode(wavData);
  const blob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = 'envcore-master-hq.wav';
  a.click();
  URL.revokeObjectURL(url);
}
