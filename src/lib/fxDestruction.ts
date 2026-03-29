export async function applyDestruction(
  buffer: AudioBuffer,
  params: { bitcrush: number; drive: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  // WaveShaper for Drive (Soft Clip)
  function makeSoftClipCurve(amount: number) {
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    for (let i = 0 ; i < n_samples; ++i ) {
      const x = i * 2 / n_samples - 1;
      // Soft saturation using tanh-like curve
      curve[i] = Math.tanh(x * amount * 5);
    }
    return curve;
  }

  const driveNode = offCtx.createWaveShaper();
  driveNode.curve = makeSoftClipCurve(params.drive);

  // Bitcrusher Logic (quantization)
  const bitcrushNode = offCtx.createScriptProcessor(4096, 2, 2);
  const bitDepth = 16 - (params.bitcrush * 12); // Map 0-1 to 16-4 bits
  const step = Math.pow(2, bitDepth);

  bitcrushNode.onaudioprocess = (e) => {
    const input0 = e.inputBuffer.getChannelData(0);
    const input1 = e.inputBuffer.getChannelData(1);
    const output0 = e.outputBuffer.getChannelData(0);
    const output1 = e.outputBuffer.getChannelData(1);
    
    for (let i = 0; i < input0.length; i++) {
        output0[i] = Math.round(input0[i] * step) / step;
        output1[i] = Math.round(input1[i] * step) / step;
    }
  };

  source.connect(driveNode);
  driveNode.connect(bitcrushNode);
  bitcrushNode.connect(offCtx.destination);

  source.start(0);
  return await offCtx.startRendering();
}
