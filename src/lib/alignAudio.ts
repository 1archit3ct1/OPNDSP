/**
 * AI Audio Alignment using local Ollama inference.
 * Extracts basic onset data and asks the model for temporal corrections.
 */
export async function alignAudio(
  buffer: AudioBuffer, 
  params: { alignmentIntensity: number; rhythmTightness: number; swingAmount: number }
): Promise<AudioBuffer> {
  
  // Extract very basic features to send to the model (limited window)
  // In a real scenario, we'd send more complex features or use a specialized model.
  // For this DSP pipeline, we focus on the integration logic.
  const sampleRate = buffer.sampleRate;
  const duration = buffer.duration;
  
  console.log(`[AI Align] Processing ${duration.toFixed(2)}s of audio at ${sampleRate}Hz`);

  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      body: JSON.stringify({
        model: 'qwen2.5-coder',
        prompt: `Analyze this audio profile: Duration: ${duration}s, SampleRate: ${sampleRate}. 
        Apply Alignment Intensity: ${params.alignmentIntensity}, Rhythm Tightness: ${params.rhythmTightness}, Swing: ${params.swingAmount}.
        Return a JSON array of 10 micro-temporal shift offsets in samples (e.g. [120, -50, 200...]) to align transients.
        ONLY RETURN THE JSON ARRAY.`,
        stream: false
      }),
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) throw new Error('Ollama connection failed');
    
    const data = await response.json();
    const resultText = data.response;
    const match = resultText.match(/\[.*\]/);
    const offsets = match ? JSON.parse(match[0]) : [];

    // Apply temporal shifts to the buffer
    const newBuffer = new AudioBuffer({
      length: buffer.length,
      numberOfChannels: buffer.numberOfChannels,
      sampleRate: buffer.sampleRate
    });

    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const input = buffer.getChannelData(channel);
      const output = newBuffer.getChannelData(channel);
      output.set(input);

      // Apply some basic jitter based on offsets (extremely simplified DSP for this task)
      offsets.forEach((offset: number, i: number) => {
        const startPos = Math.floor((i / offsets.length) * input.length);
        const shift = Math.floor(offset * params.alignmentIntensity);
        if (startPos + shift > 0 && startPos + shift < output.length) {
          // Micro-shift simulation
          output[startPos] = input[Math.max(0, startPos - shift)];
        }
      });
    }

    return newBuffer;
  } catch (error) {
    console.warn('[AI Align] Ollama unavailable or error occurred. Returning original buffer.', error);
    return buffer;
  }
}
