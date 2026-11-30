import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.41" cy="6.16" r="3.09"/><path d="M4.06 17 L10.77 17 A1.80 1.80 0 0 0 12.58 15.19 C12.37 13.85 10.10 12.87 7.41 12.87 C4.73 12.87 2.46 13.85 2.25 15.19 A1.80 1.80 0 0 0 4.06 17 Z"/><path d="M13.09 7.96 L14.09 8.96 C14.53 9.41 15.26 9.41 15.71 8.96 L18.25 6.41"/>';
const s20 = '<circle cx="7.41" cy="6.16" r="3.09" fill="currentColor"/><path d="M4.06 17 L10.77 17 A1.80 1.80 0 0 0 12.58 15.19 C12.37 13.85 10.10 12.87 7.41 12.87 C4.73 12.87 2.46 13.85 2.25 15.19 A1.80 1.80 0 0 0 4.06 17 Z" fill="currentColor"/><path d="M13.09 7.96 L14.09 8.96 C14.53 9.41 15.26 9.41 15.71 8.96 L18.25 6.41"/>';
const o16 = '<circle cx="5.93" cy="5.07" r="2.47"/><path d="M3.25 13.75 L8.61 13.75 A1.44 1.44 0 0 0 10.06 12.30 C9.89 11.23 8.08 10.44 5.93 10.44 C3.78 10.44 1.97 11.23 1.80 12.30 A1.44 1.44 0 0 0 3.25 13.75 Z"/><path d="M10.47 6.52 L11.27 7.31 C11.63 7.67 12.21 7.67 12.57 7.31 L14.60 5.28"/>';
const s16 = '<circle cx="5.93" cy="5.07" r="2.47" fill="currentColor"/><path d="M3.25 13.75 L8.61 13.75 A1.44 1.44 0 0 0 10.06 12.30 C9.89 11.23 8.08 10.44 5.93 10.44 C3.78 10.44 1.97 11.23 1.80 12.30 A1.44 1.44 0 0 0 3.25 13.75 Z" fill="currentColor"/><path d="M10.47 6.52 L11.27 7.31 C11.63 7.67 12.21 7.67 12.57 7.31 L14.60 5.28"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User check (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
