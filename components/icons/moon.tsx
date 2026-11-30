import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.02 A5.98 5.98 0 0 0 17.98 10 A7.98 7.98 0 1 1 10 2.02 Z"/>';
const s20 = '<path d="M10 2.02 A5.98 5.98 0 0 0 17.98 10 A7.98 7.98 0 1 1 10 2.02 Z" fill="currentColor"/>';
const o16 = '<path d="M8 1.61 A4.78 4.78 0 0 0 14.38 8 A6.38 6.38 0 1 1 8 1.61 Z"/>';
const s16 = '<path d="M8 1.61 A4.78 4.78 0 0 0 14.38 8 A6.38 6.38 0 1 1 8 1.61 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Moon (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MoonIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
