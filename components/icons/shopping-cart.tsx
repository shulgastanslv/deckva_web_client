import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.92 5 L15.58 5 A1.82 1.82 0 0 1 17.37 7.23 L16.76 10.34 C16.32 12.62 15.87 13 13.60 13 L8.65 13 C6.45 13 6.01 12.63 5.51 10.44 L4.42 5.65 A0.52 0.52 0 0 1 4.92 5 Z"/><path d="M1.40 2 L2.45 2 A1.56 1.56 0 0 1 3.96 3.46 L4.27 5"/><circle cx="7.39" cy="17.16" r="1.45" fill="currentColor" stroke="none"/><circle cx="14.68" cy="17.16" r="1.45" fill="currentColor" stroke="none"/>';
const s20 = '<path d="M4.92 5 L15.58 5 A1.82 1.82 0 0 1 17.37 7.23 L16.76 10.34 C16.32 12.62 15.87 13 13.60 13 L8.65 13 C6.45 13 6.01 12.63 5.51 10.44 L4.42 5.65 A0.52 0.52 0 0 1 4.92 5 Z" fill="currentColor"/><path d="M1.40 2 L2.45 2 A1.56 1.56 0 0 1 3.96 3.46 L4.27 5"/><circle cx="7.39" cy="17.16" r="1.45" fill="currentColor" stroke="none"/><circle cx="14.68" cy="17.16" r="1.45" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M3.94 3.75 L12.47 3.75 A1.45 1.45 0 0 1 13.89 5.56 L13.41 8.09 C13.05 9.94 12.69 10.25 10.88 10.25 L6.92 10.25 C5.16 10.25 4.81 9.95 4.41 8.17 L3.53 4.28 A0.41 0.41 0 0 1 3.94 3.75 Z"/><path d="M1.12 1.75 L1.96 1.75 A1.25 1.25 0 0 1 3.16 2.72 L3.41 3.75"/><circle cx="5.91" cy="13.58" r="1.16" fill="currentColor" stroke="none"/><circle cx="11.74" cy="13.58" r="1.16" fill="currentColor" stroke="none"/>';
const s16 = '<path d="M3.94 3.75 L12.47 3.75 A1.45 1.45 0 0 1 13.89 5.56 L13.41 8.09 C13.05 9.94 12.69 10.25 10.88 10.25 L6.92 10.25 C5.16 10.25 4.81 9.95 4.41 8.17 L3.53 4.28 A0.41 0.41 0 0 1 3.94 3.75 Z" fill="currentColor"/><path d="M1.12 1.75 L1.96 1.75 A1.25 1.25 0 0 1 3.16 2.72 L3.41 3.75"/><circle cx="5.91" cy="13.58" r="1.16" fill="currentColor" stroke="none"/><circle cx="11.74" cy="13.58" r="1.16" fill="currentColor" stroke="none"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Shopping cart (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ShoppingCartIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
