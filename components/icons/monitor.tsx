import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.65 3 L13.35 3 C17.34 3 18 3.69 18 7.87 L18 9.12 C18 13.30 17.34 14 13.35 14 L6.65 14 C2.66 14 2 13.30 2 9.12 L2 7.87 C2 3.69 2.66 3 6.65 3 Z"/><path d="M10 14 L10 17 M6.5 17 L13.5 17"/>';
const s20 = '<path d="M6.65 3 L13.35 3 C17.34 3 18 3.69 18 7.87 L18 9.12 C18 13.30 17.34 14 13.35 14 L6.65 14 C2.66 14 2 13.30 2 9.12 L2 7.87 C2 3.69 2.66 3 6.65 3 Z" fill="currentColor"/><path d="M10 14 L10 17 M6.5 17 L13.5 17"/>';
const o16 = '<path d="M5.52 2.25 L10.76 2.25 C13.75 2.25 14.25 2.78 14.25 6.01 L14.25 6.98 C14.25 10.21 13.75 10.75 10.76 10.75 L5.52 10.75 C2.28 10.75 1.75 10.21 1.75 6.98 L1.75 6.01 C1.75 2.78 2.28 2.25 5.52 2.25 Z"/><path d="M8.25 10.75 L8.25 13.25 M5.40 13.25 L10.87 13.25"/>';
const s16 = '<path d="M5.52 2.25 L10.76 2.25 C13.75 2.25 14.25 2.78 14.25 6.01 L14.25 6.98 C14.25 10.21 13.75 10.75 10.76 10.75 L5.52 10.75 C2.28 10.75 1.75 10.21 1.75 6.98 L1.75 6.01 C1.75 2.78 2.28 2.25 5.52 2.25 Z" fill="currentColor"/><path d="M8.25 10.75 L8.25 13.25 M5.40 13.25 L10.87 13.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Monitor (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MonitorIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
