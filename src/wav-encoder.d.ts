declare module 'wav-encoder' {
  export function encode(data: {
    sampleRate: number;
    channelData: Float32Array[];
  }): Promise<ArrayBuffer>;
  
  export function decode(buffer: ArrayBuffer): Promise<{
    sampleRate: number;
    channelData: Float32Array[];
  }>;
}
