import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10.42 A7.98 7.98 0 1 0 10 2.44 A8.66 8.66 0 0 0 4 5.00 L2.60 6.39 M2 2.44 L2 4.94 C2 6.08 2.92 7 4.05 7 L6.57 7"/><path d="M10 6.71 L10 9.1 C10 9.91 10.44 10.66 11.15 11.06 L12.56 11.84"/>';
const o16 = '<path d="M1.75 7.98 A6.38 6.38 0 1 0 8.25 1.60 A6.93 6.93 0 0 0 3.37 3.65 L2.23 4.76 M1.75 1.60 L1.75 3.60 C1.75 4.51 2.49 5.25 3.42 5.25 L5.46 5.25"/><path d="M8.25 5.02 L8.25 6.93 C8.25 7.58 8.60 8.18 9.17 8.49 L10.30 9.12"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** History (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HistoryIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
