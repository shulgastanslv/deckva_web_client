import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.79" cy="6.28" r="2.94"/><path d="M2.40 17.31 A5.39 4.65 0 0 1 13.18 17.31"/><path d="M13.18 8 L18.08 8"/>';
const s20 = '<circle cx="7.79" cy="6.28" r="2.94" fill="currentColor"/><path d="M2.40 17.31 A5.39 4.65 0 0 1 13.18 17.31 Z" fill="currentColor"/><path d="M13.18 8 L18.08 8"/>';
const o16 = '<circle cx="6.23" cy="4.87" r="2.35"/><path d="M1.92 13.69 A4.31 3.72 0 0 1 10.54 13.69"/><path d="M10.54 6.25 L14.46 6.25"/>';
const s16 = '<circle cx="6.23" cy="4.87" r="2.35" fill="currentColor"/><path d="M1.92 13.69 A4.31 3.72 0 0 1 10.54 13.69 Z" fill="currentColor"/><path d="M10.54 6.25 L14.46 6.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User round minus (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserRoundMinusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
