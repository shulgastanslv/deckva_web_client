import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 7.5 L2 6 A3.02 3.02 0 0 1 5.2 3 L14.8 3 A3.02 3.02 0 0 1 18 6 L18 14 A3.02 3.02 0 0 1 14.8 17 L11.33 17"/><path d="M2 10.5 A6.56 6.56 0 0 1 8.93 17 M2 13.75 A3.28 3.28 0 0 1 5.46 17"/><circle cx="2.26" cy="16.75" r="1.11" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.75 5.94 L1.75 4.71 A2.42 2.42 0 0 1 4.25 2.25 L11.75 2.25 A2.42 2.42 0 0 1 14.25 4.71 L14.25 11.28 A2.42 2.42 0 0 1 11.75 13.75 L9.04 13.75"/><path d="M1.75 8.41 A5.24 5.24 0 0 1 7.16 13.75 M1.75 11.08 A2.62 2.62 0 0 1 4.45 13.75"/><circle cx="1.95" cy="13.54" r="1" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Cast (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CastIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
