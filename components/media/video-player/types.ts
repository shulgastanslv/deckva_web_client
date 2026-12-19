import type * as React from "react";

export interface VideoChapter {
  /** Start timestamp in seconds. */
  time: number;
  /** Short chapter name shown on the filmstrip loupe and control bar. */
  title: string;
}

export interface VideoCaption {
  /** Start timestamp in seconds. */
  start: number;
  /** End timestamp in seconds. */
  end: number;
  /** Caption text line(s). */
  text: string;
}

export interface VideoPlayerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onTimeUpdate" | "onError"> {
  /** Video URL (MP4 / WebM). */
  src: string;
  /** Optional poster image URL shown before first playback. */
  poster?: string;
  /** Chapter markers rendered as hairline gaps along the timeline and named in the scrub loupe. */
  chapters?: VideoChapter[];
  /** Inline timed captions rendered above the controls bar. */
  captions?: VideoCaption[];
  /** Standard WebVTT (.vtt) captions URL (parsed client-side if CORS permits, plus native <track>). */
  captionSrc?: string;
  /** Pre-generated thumbnail image URLs distributed across the timeline (fallback for non-CORS videos). */
  thumbnails?: string[];
  /** Number of frames to extract into the client-side filmstrip cache (default 10). */
  filmstripFrames?: number;
  /** CSS aspect-ratio for the frame before metadata arrives (default "16 / 10"). */
  aspectRatio?: string;
  /** Start muted (default false; required by browsers when autoPlay is true). */
  muted?: boolean;
  /** Attempt automatic playback on mount (default false). */
  autoPlay?: boolean;
  /** Loop playback at end (default false). */
  loop?: boolean;
  /** Initial captions visibility when captions are provided (default false). */
  defaultCaptions?: boolean;
  /** Accessible title describing the video. */
  label?: string;
  /** Opt-in quiet Web Audio ticks on seek, bookmark return and speed change (from ui-sounds.ts). */
  sound?: boolean;
  onPlayChange?: (playing: boolean) => void;
  onTimeChange?: (currentTime: number, duration: number) => void;
}
