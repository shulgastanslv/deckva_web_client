import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4 6.85 L4 4.57 A2.44 2.44 0 0 1 6.34 2 L13.65 2 A2.44 2.44 0 0 1 16 4.57 L16 6.85"/><path d="M4 13.14 L4 15.42 A2.44 2.44 0 0 0 6.34 18 L13.65 18 A2.44 2.44 0 0 0 16 15.42 L16 13.14"/><path d="M2.09 10 L17.90 10"/>';
const s20 = '<path d="M4 6.85 L4 4.57 A2.44 2.44 0 0 1 6.34 2 L13.65 2 A2.44 2.44 0 0 1 16 4.57 L16 6.85 Z" fill="currentColor"/><path d="M4 13.14 L4 15.42 A2.44 2.44 0 0 0 6.34 18 L13.65 18 A2.44 2.44 0 0 0 16 15.42 L16 13.14 Z" fill="currentColor"/><path d="M2.09 10 L17.90 10"/>';
const o16 = '<path d="M2.75 5.69 L2.75 3.83 A1.95 1.95 0 0 1 4.80 1.75 L11.19 1.75 A1.95 1.95 0 0 1 13.25 3.83 L13.25 5.69"/><path d="M2.75 10.60 L2.75 12.32 A1.95 1.95 0 0 0 4.80 14.25 L11.19 14.25 A1.95 1.95 0 0 0 13.25 12.32 L13.25 10.60"/><path d="M1.22 8.25 L14.77 8.25"/>';
const s16 = '<path d="M2.75 5.69 L2.75 3.83 A1.95 1.95 0 0 1 4.80 1.75 L11.19 1.75 A1.95 1.95 0 0 1 13.25 3.83 L13.25 5.69 Z" fill="currentColor"/><path d="M2.75 10.60 L2.75 12.32 A1.95 1.95 0 0 0 4.80 14.25 L11.19 14.25 A1.95 1.95 0 0 0 13.25 12.32 L13.25 10.60 Z" fill="currentColor"/><path d="M1.22 8.25 L14.77 8.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square split vertical (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareSplitVerticalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
