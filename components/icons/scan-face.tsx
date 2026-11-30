import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 5.86 L2 4.75 A2.75 2.75 0 0 1 4.75 2 L5.86 2 M14.13 2 L15.24 2 A2.75 2.75 0 0 1 18 4.75 L18 5.86 M18 14.13 L18 15.24 A2.75 2.75 0 0 1 15.24 18 L14.13 18 M5.86 18 L4.75 18 A2.75 2.75 0 0 1 2 15.24 L2 14.13"/><circle cx="7.51" cy="8.06" r="1.15" fill="currentColor" stroke="none"/><circle cx="12.48" cy="8.06" r="1.15" fill="currentColor" stroke="none"/><path d="M6.96 11.93 C7.68 13.25 8.73 13.86 10 13.86 C11.26 13.86 12.31 13.25 13.03 11.93"/>';
const o16 = '<path d="M1.75 4.76 L1.75 3.90 A2.20 2.20 0 0 1 3.90 1.75 L4.76 1.75 M11.23 1.75 L12.09 1.75 A2.20 2.20 0 0 1 14.25 3.90 L14.25 4.76 M14.25 11.23 L14.25 12.09 A2.20 2.20 0 0 1 12.09 14.25 L11.23 14.25 M4.76 14.25 L3.90 14.25 A2.20 2.20 0 0 1 1.75 12.09 L1.75 11.23"/><circle cx="6.06" cy="6.49" r="1" fill="currentColor" stroke="none"/><circle cx="9.94" cy="6.49" r="1" fill="currentColor" stroke="none"/><path d="M5.62 9.50 C6.19 10.54 7.00 11.01 8 11.01 C8.99 11.01 9.81 10.54 10.37 9.50"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Scan face (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ScanFaceIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
