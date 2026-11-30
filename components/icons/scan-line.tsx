import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 5.86 L2 4.75 A2.6 2.6 0 0 1 4.75 2 L5.86 2 M14.13 2 L15.24 2 A2.6 2.6 0 0 1 18 4.75 L18 5.86 M18 14.13 L18 15.24 A2.6 2.6 0 0 1 15.24 18 L14.13 18 M5.86 18 L4.75 18 A2.6 2.6 0 0 1 2 15.24 L2 14.13"/><path d="M6.41 10 L13.58 10"/>';
const o16 = '<path d="M1.75 4.88 L1.75 3.99 A2.08 2.08 0 0 1 3.90 1.75 L4.76 1.75 M11.23 1.75 L12.09 1.75 A2.08 2.08 0 0 1 14.25 3.99 L14.25 4.88 M14.25 11.35 L14.25 12.18 A2.08 2.08 0 0 1 12.09 14.25 L11.23 14.25 M4.76 14.25 L3.90 14.25 A2.08 2.08 0 0 1 1.75 12.18 L1.75 11.35"/><path d="M5.19 8.25 L10.80 8.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Scan line (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ScanLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
