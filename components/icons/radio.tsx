import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="10.26" r="1.86" fill="currentColor" stroke="none"/><path d="M13.02 7.24 A4.27 4.27 0 0 1 13.02 13.28 M6.97 13.28 A4.27 4.27 0 0 1 6.97 7.24 M15.65 4.60 A8.00 8.00 0 0 1 15.65 15.92 M4.34 15.92 A8.00 8.00 0 0 1 4.34 4.60"/>';
const o16 = '<circle cx="8" cy="8.21" r="1.49" fill="currentColor" stroke="none"/><path d="M10.41 5.79 A3.41 3.41 0 0 1 10.41 10.63 M5.58 10.63 A3.41 3.41 0 0 1 5.58 5.79 M12.52 3.68 A6.40 6.40 0 0 1 12.52 12.74 M3.47 12.74 A6.40 6.40 0 0 1 3.47 3.68"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Radio (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RadioIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
