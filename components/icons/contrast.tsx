import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.46 10 A7.54 7.54 0 1 0 17.54 10 A7.54 7.54 0 1 0 2.46 10 Z"/><path d="M10 2.46 A7.54 7.54 0 0 1 10 17.54 Z" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.96 8 A6.03 6.03 0 1 0 14.03 8 A6.03 6.03 0 1 0 1.96 8 Z"/><path d="M8 1.96 A6.03 6.03 0 0 1 8 14.03 Z" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Contrast (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ContrastIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
