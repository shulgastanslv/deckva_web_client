import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.26 4 L12.73 4 C16.39 4 17 4.57 17 8.03 L17 8.96 C17 12.42 16.39 13 12.73 13 L8.26 13 C4.60 13 4 12.42 4 8.96 L4 8.03 C4 4.57 4.60 4 8.26 4 Z"/><path d="M2.25 16 L18.75 16"/>';
const s20 = '<path d="M8.26 4 L12.73 4 C16.39 4 17 4.57 17 8.03 L17 8.96 C17 12.42 16.39 13 12.73 13 L8.26 13 C4.60 13 4 12.42 4 8.96 L4 8.03 C4 4.57 4.60 4 8.26 4 Z" fill="currentColor"/><path d="M2.25 16 L18.75 16"/>';
const o16 = '<path d="M6.19 2.75 L9.80 2.75 C12.76 2.75 13.25 3.22 13.25 6.11 L13.25 6.88 C13.25 9.77 12.76 10.25 9.80 10.25 L6.19 10.25 C3.23 10.25 2.75 9.77 2.75 6.88 L2.75 6.11 C2.75 3.22 3.23 2.75 6.19 2.75 Z"/><path d="M1.35 13.25 L14.65 13.25"/>';
const s16 = '<path d="M6.19 2.75 L9.80 2.75 C12.76 2.75 13.25 3.22 13.25 6.11 L13.25 6.88 C13.25 9.77 12.76 10.25 9.80 10.25 L6.19 10.25 C3.23 10.25 2.75 9.77 2.75 6.88 L2.75 6.11 C2.75 3.22 3.23 2.75 6.19 2.75 Z" fill="currentColor"/><path d="M1.35 13.25 L14.65 13.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Laptop (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LaptopIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
