import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 4.81 L10 3 M8.11 3 L11.78 3"/><path d="M4.07 14.47 A6.63 6.63 0 1 0 3.96 7.72 M3 5.27 L3 6.77 C3 7.45 3.65 8 4.45 8 L6.23 8"/><path d="M10 11.06 L12.55 8.51"/>';
const o16 = '<path d="M8.25 3.88 L8.25 2.25 M6.76 2.25 L9.67 2.25"/><path d="M3.59 11.93 A5.30 5.30 0 1 0 3.51 6.50 M2.75 4.29 L2.75 5.64 C2.75 6.25 3.26 6.75 3.89 6.75 L5.28 6.75"/><path d="M8.25 9.19 L10.29 7.15"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Timer reset (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TimerResetIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
