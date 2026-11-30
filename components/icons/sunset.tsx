import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 17 L18 17 M14 17 A4 4 0 0 0 6 17 M4.13 11.4 L5.2 12.46 M15.86 11.4 L14.8 12.46 M10 2.06 L10 8.10 M7.6 6.33 L8.92 7.65 C9.51 8.25 10.48 8.25 11.08 7.65 L12.4 6.33"/>';
const o16 = '<path d="M1.85 13.75 L14.65 13.75 M11.45 13.75 A3.2 3.2 0 0 0 5.05 13.75 M3.55 9.27 L4.41 10.12 M12.94 9.27 L12.09 10.12 M8.25 1.80 L8.25 6.63 M6.33 5.21 L7.38 6.27 C7.86 6.75 8.63 6.75 9.11 6.27 L10.17 5.21"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Sunset (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SunsetIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
