import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.38 8.09 A7.33 7.33 0 0 0 11.90 17.61 Z"/><path d="M7.28 12.99 L10.27 10"/><path d="M14.07 11.08 A5.16 5.16 0 0 0 8.91 5.92 M17.88 11.08 A8.97 8.97 0 0 0 8.91 2.11"/>';
const s20 = '<path d="M2.38 8.09 A7.33 7.33 0 0 0 11.90 17.61 Z" fill="currentColor"/><path d="M7.28 12.99 L10.27 10"/><path d="M14.07 11.08 A5.16 5.16 0 0 0 8.91 5.92 M17.88 11.08 A8.97 8.97 0 0 0 8.91 2.11"/>';
const o16 = '<path d="M1.91 6.47 A5.87 5.87 0 0 0 9.52 14.08 Z"/><path d="M5.82 10.39 L8.21 8"/><path d="M11.26 8.87 A4.13 4.13 0 0 0 7.13 4.73 M14.30 8.87 A7.17 7.17 0 0 0 7.13 1.69"/>';
const s16 = '<path d="M1.91 6.47 A5.87 5.87 0 0 0 9.52 14.08 Z" fill="currentColor"/><path d="M5.82 10.39 L8.21 8"/><path d="M11.26 8.87 A4.13 4.13 0 0 0 7.13 4.73 M14.30 8.87 A7.17 7.17 0 0 0 7.13 1.69"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Satellite dish (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SatelliteDishIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
