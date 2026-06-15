export type MediaType = 'image' | 'video';

export type FrameType = 'first' | 'change' | 'fallback';

export interface MediaMetadataDTO {
  durationMs?: number;
  width?: number;
  height?: number;
}
