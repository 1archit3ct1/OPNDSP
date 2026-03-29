const noteToFreq = (note: string, octave: number = 4) => {
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const semitones = notes.indexOf(note);
  return 440 * Math.pow(2, (octave - 4) + (semitones - 9) / 12);
};

export async function processAutotune(
  buffer: AudioBuffer,
  params: {
    key: string;
    scale: string;
    retuneSpeed: number;
    humanize: number;
    formantShift: number;
    vibrato: number;
  }
): Promise<AudioBuffer> {
  const offCtx = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );

  await offCtx.audioWorklet.addModule('/pitchCorrectProcessor.js');

  const source = offCtx.createBufferSource();
  source.buffer = buffer;

  const pitchNode = new AudioWorkletNode(offCtx, 'pitch-correct-processor', {
    parameterData: {
      retuneSpeed: params.retuneSpeed,
      humanize: params.humanize,
      vibrato: params.vibrato,
      targetFreq: noteToFreq(params.key)
    }
  });

  source.connect(pitchNode);
  pitchNode.connect(offCtx.destination);

  source.start(0);
  const result = await offCtx.startRendering();
  return result;
}
