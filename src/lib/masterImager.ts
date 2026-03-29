export async function applyImager(
  buffer: AudioBuffer,
  params: { rotation: number; asymmetry: number }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  const L = buffer.getChannelData(0);
  const R = buffer.getChannelData(1);
  const outBuffer = offCtx.createBuffer(2, buffer.length, buffer.sampleRate);
  const outL = outBuffer.getChannelData(0);
  const outR = outBuffer.getChannelData(1);

  const rad = (params.rotation * Math.PI) / 180;
  const asymL = 1.0 - Math.max(0, params.asymmetry);
  const asymR = 1.0 - Math.max(0, -params.asymmetry);

  for (let i = 0; i < L.length; i++) {
    // 1. M/S Encode
    const M = (L[i] + R[i]) * 0.5;
    const S = (L[i] - R[i]) * 0.5;

    // 2. Vector Rotation in M/S Space
    const rotM = M * Math.cos(rad) - S * Math.sin(rad);
    const rotS = M * Math.sin(rad) + S * Math.cos(rad);

    // 3. M/S Decode to L'/R'
    let decL = (rotM + rotS);
    let decR = (rotM - rotS);

    // 4. Asymmetry Offset
    outL[i] = decL * asymL;
    outR[i] = decR * asymR;
  }

  return outBuffer;
}
