import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M13.69 8.59 L14.85 10.61 C18 16.09 17.47 17 11.16 17 L8.83 17 C2.52 17 2 16.09 5.14 10.61 L6.30 8.59 C9.47 3.07 10.52 3.07 13.69 8.59 Z"/>';
const s20 = '<path d="M13.69 8.59 L14.85 10.61 C18 16.09 17.47 17 11.16 17 L8.83 17 C2.52 17 2 16.09 5.14 10.61 L6.30 8.59 C9.47 3.07 10.52 3.07 13.69 8.59 Z" fill="currentColor"/>';
const o16 = '<path d="M10.95 6.52 L11.88 8.14 C14.4 12.52 13.98 13.25 8.93 13.25 L7.07 13.25 C2.02 13.25 1.6 12.52 4.11 8.14 L5.04 6.52 C7.58 2.10 8.42 2.10 10.95 6.52 Z"/>';
const s16 = '<path d="M10.95 6.52 L11.88 8.14 C14.4 12.52 13.98 13.25 8.93 13.25 L7.07 13.25 C2.02 13.25 1.6 12.52 4.11 8.14 L5.04 6.52 C7.58 2.10 8.42 2.10 10.95 6.52 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Triangle (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TriangleIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
