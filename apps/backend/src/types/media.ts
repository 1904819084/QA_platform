export interface VideoMetadata {
  durationMs?: number;
  width?: number;
  height?: number;
}

export interface ExtractedFrameFile {
  frameType: 'first' | 'change' | 'fallback';
  timestampMs: number;
  path: string;
}
