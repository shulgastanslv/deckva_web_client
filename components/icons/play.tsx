import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.45 5.00 L13.91 7.84 A2.9 2.9 0 0 1 13.91 12.73 L9.45 15.57 A2.9 2.9 0 0 1 5 13.12 L5 7.45 A2.9 2.9 0 0 1 9.45 5.00 Z"/>';
const s20 = '<path d="M9.45 5.00 L13.91 7.84 A2.9 2.9 0 0 1 13.91 12.73 L9.45 15.57 A2.9 2.9 0 0 1 5 13.12 L5 7.45 A2.9 2.9 0 0 1 9.45 5.00 Z" fill="currentColor"/>';
const o16 = '<path d="M7.81 4.00 L11.38 6.27 A2.32 2.32 0 0 1 11.38 10.18 L7.81 12.45 A2.32 2.32 0 0 1 4.25 10.50 L4.25 5.96 A2.32 2.32 0 0 1 7.81 4.00 Z"/>';
const s16 = '<path d="M7.81 4.00 L11.38 6.27 A2.32 2.32 0 0 1 11.38 10.18 L7.81 12.45 A2.32 2.32 0 0 1 4.25 10.50 L4.25 5.96 A2.32 2.32 0 0 1 7.81 4.00 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Play (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PlayIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
