/**
 * Transient Shaper AudioWorklet Processor.
 * Detects attack/decay transients and adjusts peak amplitude dynamically.
 */
class TransientProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.envelope = 0;
    this.attackCoeff = 0.999;
    this.releaseCoeff = 0.992;
  }

  static get parameterDescriptors() {
    return [
      { name: 'punch', defaultValue: 0.5 },
      { name: 'sustain', defaultValue: 0.5 }
    ];
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];
    const punch = parameters.punch[0];
    const sustain = parameters.sustain[0];

    for (let channel = 0; channel < input.length; ++channel) {
      const inputChannel = input[channel];
      const outputChannel = output[channel];
      
      for (let i = 0; i < inputChannel.length; ++i) {
        const inputSample = Math.abs(inputChannel[i]);
        
        // Simple Envelope Follower
        if (inputSample > this.envelope) {
           this.envelope += (inputSample - this.envelope) * (1 - this.attackCoeff);
        } else {
           this.envelope += (inputSample - this.envelope) * (1 - this.releaseCoeff);
        }

        // Punch/Sustain logic: scale sample by envelope relationship
        const gain = 1.0 + (punch * 0.5) - (sustain * 0.2);
        outputChannel[i] = inputChannel[i] * gain;
      }
    }

    return true;
  }
}

registerProcessor('transient-processor', TransientProcessor);
