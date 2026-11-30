import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.21 6.21 L9.09 2.56 A1.38 1.38 0 0 1 10.90 2.56 L15.78 6.21 A0.99 0.99 0 0 1 15.16 8 L4.83 8 A0.99 0.99 0 0 1 4.21 6.21 Z"/><path d="M5 10.70 L5 15.02 M10 10.70 L10 15.02 M15 10.70 L15 15.02"/><path d="M1.94 18 L18.05 18"/>';
const s20 = '<path d="M4.21 6.21 L9.09 2.56 A1.38 1.38 0 0 1 10.90 2.56 L15.78 6.21 A0.99 0.99 0 0 1 15.16 8 L4.83 8 A0.99 0.99 0 0 1 4.21 6.21 Z" fill="currentColor"/><path d="M5 10.70 L5 15.02 M10 10.70 L10 15.02 M15 10.70 L15 15.02"/><path d="M1.94 18 L18.05 18"/>';
const o16 = '<path d="M3.62 4.82 L7.52 1.90 A1.11 1.11 0 0 1 8.88 1.90 L12.37 4.82 A0.79 0.79 0 0 1 11.88 6.25 L4.11 6.25 A0.79 0.79 0 0 1 3.62 4.82 Z"/><path d="M4.25 8.41 L4.25 11.87 M8.25 8.41 L8.25 11.87 M11.75 8.41 L11.75 11.87"/><path d="M1.80 14.25 L14.19 14.25"/>';
const s16 = '<path d="M3.62 4.82 L7.52 1.90 A1.11 1.11 0 0 1 8.88 1.90 L12.37 4.82 A0.79 0.79 0 0 1 11.88 6.25 L4.11 6.25 A0.79 0.79 0 0 1 3.62 4.82 Z" fill="currentColor"/><path d="M4.25 8.41 L4.25 11.87 M8.25 8.41 L8.25 11.87 M11.75 8.41 L11.75 11.87"/><path d="M1.80 14.25 L14.19 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Landmark (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LandmarkIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
