export const MAX_VIDEO_SECONDS = 30;
export const VIDEO_TOO_LONG = "video-too-long";

/** Encoder and metadata rounding can add a fraction of a second. */
const DURATION_SLACK = 0.45;

export function videoDurationTooLong(seconds: number): boolean {
  return Number.isFinite(seconds) && seconds > MAX_VIDEO_SECONDS + DURATION_SLACK;
}
