import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.28" cy="6.61" r="3.25"/><path d="M3.76 18 L10.81 18 A1.89 1.89 0 0 0 12.71 16.10 C12.49 14.69 10.10 13.66 7.28 13.66 C4.46 13.66 2.08 14.69 1.86 16.10 A1.89 1.89 0 0 0 3.76 18 Z"/><path d="M14.06 6.33 L17.86 10.13 M17.86 6.33 L14.06 10.13"/>';
const s20 = '<circle cx="7.28" cy="6.61" r="3.25" fill="currentColor"/><path d="M3.76 18 L10.81 18 A1.89 1.89 0 0 0 12.71 16.10 C12.49 14.69 10.10 13.66 7.28 13.66 C4.46 13.66 2.08 14.69 1.86 16.10 A1.89 1.89 0 0 0 3.76 18 Z" fill="currentColor"/><path d="M14.06 6.33 L17.86 10.13 M17.86 6.33 L14.06 10.13"/>';
const o16 = '<circle cx="5.83" cy="5.13" r="2.60"/><path d="M3.01 14.25 L8.65 14.25 A1.51 1.51 0 0 0 10.16 12.73 C9.99 11.60 8.08 10.77 5.83 10.77 C3.57 10.77 1.66 11.60 1.49 12.73 A1.51 1.51 0 0 0 3.01 14.25 Z"/><path d="M11.25 4.92 L14.29 7.95 M14.29 4.92 L11.25 7.95"/>';
const s16 = '<circle cx="5.83" cy="5.13" r="2.60" fill="currentColor"/><path d="M3.01 14.25 L8.65 14.25 A1.51 1.51 0 0 0 10.16 12.73 C9.99 11.60 8.08 10.77 5.83 10.77 C3.57 10.77 1.66 11.60 1.49 12.73 A1.51 1.51 0 0 0 3.01 14.25 Z" fill="currentColor"/><path d="M11.25 4.92 L14.29 7.95 M14.29 4.92 L11.25 7.95"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User x (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserXIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
