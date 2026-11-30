import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.25 2 L11.75 2 A2.48 2.48 0 0 1 14 4.57 L14 15.42 A2.48 2.48 0 0 1 11.75 18 L8.25 18 A2.48 2.48 0 0 1 6 15.42 L6 4.57 A2.48 2.48 0 0 1 8.25 2 Z"/><path d="M2 4 L2 16 M18 4 L18 16"/>';
const s20 = '<path d="M8.25 2 L11.75 2 A2.48 2.48 0 0 1 14 4.57 L14 15.42 A2.48 2.48 0 0 1 11.75 18 L8.25 18 A2.48 2.48 0 0 1 6 15.42 L6 4.57 A2.48 2.48 0 0 1 8.25 2 Z" fill="currentColor"/><path d="M2 4 L2 16 M18 4 L18 16"/>';
const o16 = '<path d="M6.35 1.75 L9.64 1.75 A1.98 1.98 0 0 1 11.75 3.75 L11.75 12.24 A1.98 1.98 0 0 1 9.64 14.25 L6.35 14.25 A1.98 1.98 0 0 1 4.25 12.24 L4.25 3.75 A1.98 1.98 0 0 1 6.35 1.75 Z"/><path d="M1.75 3.31 L1.75 12.68 M14.25 3.31 L14.25 12.68"/>';
const s16 = '<path d="M6.35 1.75 L9.64 1.75 A1.98 1.98 0 0 1 11.75 3.75 L11.75 12.24 A1.98 1.98 0 0 1 9.64 14.25 L6.35 14.25 A1.98 1.98 0 0 1 4.25 12.24 L4.25 3.75 A1.98 1.98 0 0 1 6.35 1.75 Z" fill="currentColor"/><path d="M1.75 3.31 L1.75 12.68 M14.25 3.31 L14.25 12.68"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Gallery horizontal (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GalleryHorizontalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
