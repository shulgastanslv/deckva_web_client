import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 8.04 A12.44 12.44 0 0 1 18 8.04 M4.60 11.14 A8.39 8.39 0 0 1 15.39 11.14 M7.21 14.26 A4.33 4.33 0 0 1 12.78 14.26"/><circle cx="10" cy="17.57" r="1.35" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.6 6.43 A9.95 9.95 0 0 1 14.4 6.43 M3.68 8.91 A6.71 6.71 0 0 1 12.31 8.91 M5.77 11.41 A3.46 3.46 0 0 1 10.22 11.41"/><circle cx="8" cy="14.06" r="1.08" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Wifi (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WifiIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
