import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.5 2 L16.5 2 A2.5 2.5 0 0 1 19 4.5 L19 15.5 A2.5 2.5 0 0 1 16.5 18 L8.5 18 A2.5 2.5 0 0 1 6 15.5 L6 4.5 A2.5 2.5 0 0 1 8.5 2 Z"/><path d="M2 5.5 L2 14.5 M4.25 3.5 L4.25 16.5"/>';
const s20 = '<path d="M8.5 2 L16.5 2 A2.5 2.5 0 0 1 19 4.5 L19 15.5 A2.5 2.5 0 0 1 16.5 18 L8.5 18 A2.5 2.5 0 0 1 6 15.5 L6 4.5 A2.5 2.5 0 0 1 8.5 2 Z" fill="currentColor"/><path d="M2 5.5 L2 14.5 M4.25 3.5 L4.25 16.5"/>';
const o16 = '<path d="M6.9 1.75 L13.1 1.75 A2 2 0 0 1 15.25 3.75 L15.25 12.25 A2 2 0 0 1 13.1 14.25 L6.9 14.25 A2 2 0 0 1 4.75 12.25 L4.75 3.75 A2 2 0 0 1 6.9 1.75 Z"/><path d="M1.75 4.4 L1.75 11.6 M3.5 2.9 L3.5 13.1"/>';
const s16 = '<path d="M6.9 1.75 L13.1 1.75 A2 2 0 0 1 15.25 3.75 L15.25 12.25 A2 2 0 0 1 13.1 14.25 L6.9 14.25 A2 2 0 0 1 4.75 12.25 L4.75 3.75 A2 2 0 0 1 6.9 1.75 Z" fill="currentColor"/><path d="M1.75 4.4 L1.75 11.6 M3.5 2.9 L3.5 13.1"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Gallery horizontal end (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GalleryHorizontalEndIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
