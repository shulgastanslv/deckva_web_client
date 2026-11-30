import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="7.39" r="1.69" fill="currentColor" stroke="none"/><path d="M5.77 18.66 L9.03 9.96 C9.37 9.07 10.63 9.07 10.96 9.96 L14.22 18.66 M7.18 15 L12.81 15"/><path d="M13.77 4.44 A4.78 4.78 0 0 1 13.77 10.34 M6.22 10.34 A4.78 4.78 0 0 1 6.22 4.44 M16.43 2.37 A8.16 8.16 0 0 1 16.43 12.42 M3.56 12.42 A8.16 8.16 0 0 1 3.56 2.37"/>';
const o16 = '<circle cx="8" cy="6.16" r="1.35" fill="currentColor" stroke="none"/><path d="M4.62 15.17 L7.23 8.22 C7.49 7.51 8.50 7.51 8.77 8.22 L11.37 15.17 M5.74 12.25 L10.25 12.25"/><path d="M11.01 3.80 A3.83 3.83 0 0 1 11.01 8.52 M4.98 8.52 A3.83 3.83 0 0 1 4.98 3.80 M13.14 2.14 A6.53 6.53 0 0 1 13.14 10.18 M2.85 10.18 A6.53 6.53 0 0 1 2.85 2.14"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Radio tower (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RadioTowerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
