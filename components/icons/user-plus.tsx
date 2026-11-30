import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.74" cy="6.45" r="3.09"/><path d="M4.38 17 L11.09 17 A1.80 1.80 0 0 0 12.90 15.25 C12.69 13.95 10.42 13 7.74 13 C5.05 13 2.78 13.95 2.58 15.25 A1.80 1.80 0 0 0 4.38 17 Z"/><path d="M16 5.41 L16 10.5 M13.41 8 L18.58 8"/>';
const s20 = '<circle cx="7.74" cy="6.45" r="3.09" fill="currentColor"/><path d="M4.38 17 L11.09 17 A1.80 1.80 0 0 0 12.90 15.25 C12.69 13.95 10.42 13 7.74 13 C5.05 13 2.78 13.95 2.58 15.25 A1.80 1.80 0 0 0 4.38 17 Z" fill="currentColor"/><path d="M16 5.41 L16 10.5 M13.41 8 L18.58 8"/>';
const o16 = '<circle cx="6.14" cy="5.01" r="2.47"/><path d="M3.46 13.75 L8.82 13.75 A1.44 1.44 0 0 0 10.27 12.29 C10.10 11.20 8.29 10.41 6.14 10.41 C3.99 10.41 2.18 11.20 2.01 12.29 A1.44 1.44 0 0 0 3.46 13.75 Z"/><path d="M12.75 4.18 L12.75 8.33 M10.68 6.25 L14.81 6.25"/>';
const s16 = '<circle cx="6.14" cy="5.01" r="2.47" fill="currentColor"/><path d="M3.46 13.75 L8.82 13.75 A1.44 1.44 0 0 0 10.27 12.29 C10.10 11.20 8.29 10.41 6.14 10.41 C3.99 10.41 2.18 11.20 2.01 12.29 A1.44 1.44 0 0 0 3.46 13.75 Z" fill="currentColor"/><path d="M12.75 4.18 L12.75 8.33 M10.68 6.25 L14.81 6.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User plus (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserPlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
