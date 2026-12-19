export type { MediaMeta } from "@/lib/infinity/media-objects-meta";
export {
  isMediaObject,
  getMediaElement,
  formatMediaClock,
} from "@/lib/infinity/media-objects-meta";
export {
  syncAudioPlayerChrome,
  createAudioFabricObject,
} from "@/lib/infinity/media-objects-audio";
export {
  startVideoRenderLoop,
  createVideoFabricImage,
} from "@/lib/infinity/media-objects-video";
export { hydrateMediaObjects } from "@/lib/infinity/media-objects-hydrate";
export {
  isMediaPlaying,
  isMediaMuted,
  toggleMediaPlayback,
  setMediaMuted,
  downloadActiveMedia,
  playActiveAudio,
} from "@/lib/infinity/media-objects-playback";
