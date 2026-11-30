import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 6 L2 4.85 A2.75 2.75 0 0 1 4.85 2 L6 2 M14 2 L15.14 2 A2.75 2.75 0 0 1 18 4.85 L18 6 M18 14 L18 15.14 A2.75 2.75 0 0 1 15.14 18 L14 18 M6 18 L4.85 18 A2.75 2.75 0 0 1 2 15.14 L2 14"/><path d="M6 6.53 L6 13.46 M14 6.53 L14 13.46"/><path d="M9.75 6 L10.25 6 A0.82 0.82 0 0 1 11 6.8 L11 13.2 A0.82 0.82 0 0 1 10.25 14 L9.75 14 A0.82 0.82 0 0 1 9 13.2 L9 6.8 A0.82 0.82 0 0 1 9.75 6 Z" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.75 4.75 L1.75 3.89 A2.20 2.20 0 0 1 3.89 1.75 L4.75 1.75 M11.25 1.75 L12.10 1.75 A2.20 2.20 0 0 1 14.25 3.89 L14.25 4.75 M14.25 11.25 L14.25 12.10 A2.20 2.20 0 0 1 12.10 14.25 L11.25 14.25 M4.75 14.25 L3.89 14.25 A2.20 2.20 0 0 1 1.75 12.10 L1.75 11.25"/><path d="M4.75 5.18 L4.75 10.81 M11.25 5.18 L11.25 10.81"/><path d="M7.81 4.75 L8.18 4.75 A0.66 0.66 0 0 1 8.75 5.4 L8.75 10.6 A0.66 0.66 0 0 1 8.18 11.25 L7.81 11.25 A0.66 0.66 0 0 1 7.25 10.6 L7.25 5.4 A0.66 0.66 0 0 1 7.81 4.75 Z" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Scan barcode (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ScanBarcodeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
