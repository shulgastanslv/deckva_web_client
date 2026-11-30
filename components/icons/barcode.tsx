import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 3.01 L2 16.98 M5 3.01 L5 16.98 M15 3.01 L15 16.98 M18 3.01 L18 16.98"/><path d="M9.16 2 L10.83 2 A0.99 0.99 0 0 1 12 3.01 L12 16.98 A0.99 0.99 0 0 1 10.83 18 L9.16 18 A0.99 0.99 0 0 1 8 16.98 L8 3.01 A0.99 0.99 0 0 1 9.16 2 Z" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.75 2.54 L1.75 13.45 M4.25 2.54 L4.25 13.45 M11.75 2.54 L11.75 13.45 M14.25 2.54 L14.25 13.45"/><path d="M7.47 1.75 L8.52 1.75 A0.79 0.79 0 0 1 9.25 2.54 L9.25 13.45 A0.79 0.79 0 0 1 8.52 14.25 L7.47 14.25 A0.79 0.79 0 0 1 6.75 13.45 L6.75 2.54 A0.79 0.79 0 0 1 7.47 1.75 Z" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Barcode (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BarcodeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
