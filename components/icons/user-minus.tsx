import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.41" cy="6.45" r="3.09"/><path d="M4.06 17 L10.77 17 A1.80 1.80 0 0 0 12.58 15.25 C12.37 13.95 10.10 13 7.41 13 C4.73 13 2.46 13.95 2.25 15.25 A1.80 1.80 0 0 0 4.06 17 Z"/><path d="M13.09 8 L18.25 8"/>';
const s20 = '<circle cx="7.41" cy="6.45" r="3.09" fill="currentColor"/><path d="M4.06 17 L10.77 17 A1.80 1.80 0 0 0 12.58 15.25 C12.37 13.95 10.10 13 7.41 13 C4.73 13 2.46 13.95 2.25 15.25 A1.80 1.80 0 0 0 4.06 17 Z" fill="currentColor"/><path d="M13.09 8 L18.25 8"/>';
const o16 = '<circle cx="5.93" cy="5.01" r="2.47"/><path d="M3.25 13.75 L8.61 13.75 A1.44 1.44 0 0 0 10.06 12.29 C9.89 11.20 8.08 10.41 5.93 10.41 C3.78 10.41 1.97 11.20 1.80 12.29 A1.44 1.44 0 0 0 3.25 13.75 Z"/><path d="M10.47 6.25 L14.60 6.25"/>';
const s16 = '<circle cx="5.93" cy="5.01" r="2.47" fill="currentColor"/><path d="M3.25 13.75 L8.61 13.75 A1.44 1.44 0 0 0 10.06 12.29 C9.89 11.20 8.08 10.41 5.93 10.41 C3.78 10.41 1.97 11.20 1.80 12.29 A1.44 1.44 0 0 0 3.25 13.75 Z" fill="currentColor"/><path d="M10.47 6.25 L14.60 6.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User minus (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserMinusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
