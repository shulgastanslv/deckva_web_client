import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.47 13.65 C2.07 12.53 1.90 11.29 1.90 10 A7.87 7.87 0 0 1 16.85 5.78"/><path d="M17.92 9.15 C18.03 9.77 18.09 10.45 18.09 11.12 C18.09 12.69 17.92 14.21 17.53 15.62"/><path d="M5.58 17.31 C5.23 15.73 5 13.82 5 11.68 L5 10.28 A4.77 4.77 0 0 1 15 10.28 L15 11.68 C15 13.93 14.64 16.01 14 17.87"/><path d="M10 10 L10 11.68 C10 14.04 9.52 16.24 8.70 18.15"/>';
const o16 = '<path d="M2.22 10.92 C1.91 10.02 1.77 9.03 1.77 8 A6.29 6.29 0 0 1 13.23 4.62"/><path d="M14.08 7.32 C14.17 7.82 14.22 8.36 14.22 8.9 C14.22 10.15 14.08 11.37 13.77 12.49"/><path d="M4.72 13.84 C4.43 12.58 4.25 11.05 4.25 9.34 L4.25 8.22 A3.82 3.82 0 0 1 11.75 8.22 L11.75 9.34 C11.75 11.14 11.50 12.81 11.05 14.29"/><path d="M8.25 8 L8.25 9.34 C8.25 11.23 7.87 12.99 7.21 14.52"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Fingerprint (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FingerprintIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
