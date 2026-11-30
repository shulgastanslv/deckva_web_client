import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 9.72 L2 8.61 A3.38 3.38 0 0 1 5.58 5 L16.64 5 M14.41 2.14 L16.08 3.71 C16.83 4.42 16.83 5.61 16.08 6.37 L14.41 8.05 M18 10.27 L18 11.38 A3.38 3.38 0 0 1 14.41 15 L3.35 15 M5.58 11.94 L3.91 13.62 C3.16 14.38 3.16 15.57 3.91 16.28 L5.58 17.86"/>';
const o16 = '<path d="M1.75 7.79 L1.75 6.95 A2.70 2.70 0 0 1 4.55 4.25 L13.19 4.25 M11.44 1.96 L12.75 3.22 C13.34 3.78 13.34 4.71 12.75 5.28 L11.44 6.54 M14.25 8.20 L14.25 9.04 A2.70 2.70 0 0 1 11.44 11.75 L2.80 11.75 M4.55 9.45 L3.24 10.71 C2.65 11.28 2.65 12.21 3.24 12.78 L4.55 14.03"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Repeat (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RepeatIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
