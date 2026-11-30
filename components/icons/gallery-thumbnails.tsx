import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.66 3 L15.33 3 A2.66 2.66 0 0 1 18 5.43 L18 9.56 A2.66 2.66 0 0 1 15.33 12 L4.66 12 A2.66 2.66 0 0 1 2 9.56 L2 5.43 A2.66 2.66 0 0 1 4.66 3 Z"/><path d="M2.53 16 L3.86 16 M7.06 16 L8.4 16 M11.6 16 L12.93 16 M16.13 16 L17.46 16"/>';
const s20 = '<path d="M4.66 3 L15.33 3 A2.66 2.66 0 0 1 18 5.43 L18 9.56 A2.66 2.66 0 0 1 15.33 12 L4.66 12 A2.66 2.66 0 0 1 2 9.56 L2 5.43 A2.66 2.66 0 0 1 4.66 3 Z" fill="currentColor"/><path d="M2.53 16 L3.86 16 M7.06 16 L8.4 16 M11.6 16 L12.93 16 M16.13 16 L17.46 16"/>';
const o16 = '<path d="M3.83 2.25 L12.16 2.25 A2.13 2.13 0 0 1 14.25 4.27 L14.25 7.72 A2.13 2.13 0 0 1 12.16 9.75 L3.83 9.75 A2.13 2.13 0 0 1 1.75 7.72 L1.75 4.27 A2.13 2.13 0 0 1 3.83 2.25 Z"/><path d="M2.16 13.25 L3.20 13.25 M5.70 13.25 L6.75 13.25 M9.25 13.25 L10.29 13.25 M12.79 13.25 L13.83 13.25"/>';
const s16 = '<path d="M3.83 2.25 L12.16 2.25 A2.13 2.13 0 0 1 14.25 4.27 L14.25 7.72 A2.13 2.13 0 0 1 12.16 9.75 L3.83 9.75 A2.13 2.13 0 0 1 1.75 7.72 L1.75 4.27 A2.13 2.13 0 0 1 3.83 2.25 Z" fill="currentColor"/><path d="M2.16 13.25 L3.20 13.25 M5.70 13.25 L6.75 13.25 M9.25 13.25 L10.29 13.25 M12.79 13.25 L13.83 13.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Gallery thumbnails (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GalleryThumbnailsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
