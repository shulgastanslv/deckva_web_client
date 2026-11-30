import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 17 L18 17 M14 17 A4 4 0 0 0 6 17 M4.13 11.4 L5.2 12.46 M15.86 11.4 L14.8 12.46 M10 2.69 L10 8.73 M7.6 4.46 L8.92 3.14 C9.51 2.55 10.48 2.55 11.08 3.14 L12.4 4.46"/>';
const o16 = '<path d="M1.85 13.75 L14.65 13.75 M11.45 13.75 A3.2 3.2 0 0 0 5.05 13.75 M3.55 9.27 L4.41 10.12 M12.94 9.27 L12.09 10.12 M8.25 2.30 L8.25 7.13 M6.33 3.72 L7.38 2.66 C7.86 2.19 8.63 2.19 9.11 2.66 L10.17 3.72"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Sunrise (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SunriseIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
