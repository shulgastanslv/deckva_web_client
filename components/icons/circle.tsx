import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/>';
const s20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/>';
const s16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Circle (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
