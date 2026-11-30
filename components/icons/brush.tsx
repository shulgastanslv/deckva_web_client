import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.42 11.31 C6.31 10.78 4.57 12 4.05 14.05 C3.73 15.36 3 16.52 2.10 17.21 C4.84 17.79 7.78 16.94 9.31 15.36 C10.47 14.21 10.63 12.47 9.73 11.57 Z"/><path d="M8.42 11.31 L15.52 3.15 A1.52 1.52 0 0 1 17.68 5.31 L9.73 11.57"/>';
const s20 = '<path d="M8.42 11.31 C6.31 10.78 4.57 12 4.05 14.05 C3.73 15.36 3 16.52 2.10 17.21 C4.84 17.79 7.78 16.94 9.31 15.36 C10.47 14.21 10.63 12.47 9.73 11.57 Z" fill="currentColor"/><path d="M8.42 11.31 L15.52 3.15 A1.52 1.52 0 0 1 17.68 5.31 L9.73 11.57 Z" fill="currentColor"/>';
const o16 = '<path d="M6.73 9.05 C5.05 8.63 3.66 9.6 3.24 11.24 C2.98 12.29 2.4 13.22 1.68 13.76 C3.87 14.23 6.23 13.55 7.45 12.29 C8.37 11.36 8.50 9.97 7.78 9.26 Z"/><path d="M6.73 9.05 L12.42 2.52 A1.22 1.22 0 0 1 14.14 4.25 L7.78 9.26"/>';
const s16 = '<path d="M6.73 9.05 C5.05 8.63 3.66 9.6 3.24 11.24 C2.98 12.29 2.4 13.22 1.68 13.76 C3.87 14.23 6.23 13.55 7.45 12.29 C8.37 11.36 8.50 9.97 7.78 9.26 Z" fill="currentColor"/><path d="M6.73 9.05 L12.42 2.52 A1.22 1.22 0 0 1 14.14 4.25 L7.78 9.26 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Brush (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BrushIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
