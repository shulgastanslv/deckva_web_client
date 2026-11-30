import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 6.11 L2 4.94 A2.75 2.75 0 0 1 4.75 2 L5.86 2 M14.13 2 L15.24 2 A2.75 2.75 0 0 1 18 4.94 L18 6.11 M18 13.88 L18 15.05 A2.75 2.75 0 0 1 15.24 18 L14.13 18 M5.86 18 L4.75 18 A2.75 2.75 0 0 1 2 15.05 L2 13.88 M5.86 7 L12.48 7 M5.86 10 L14.13 10 M5.86 13 L10.82 13"/>';
const o16 = '<path d="M1.75 4.63 L1.75 3.80 A2.20 2.20 0 0 1 3.90 1.75 L4.76 1.75 M11.23 1.75 L12.09 1.75 A2.20 2.20 0 0 1 14.25 3.80 L14.25 4.63 M14.25 11.36 L14.25 12.19 A2.20 2.20 0 0 1 12.09 14.25 L11.23 14.25 M4.76 14.25 L3.90 14.25 A2.20 2.20 0 0 1 1.75 12.19 L1.75 11.36 M4.76 5.25 L9.94 5.25 M4.76 8.25 L11.23 8.25 M4.76 10.75 L8.64 10.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Scan text (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ScanTextIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
