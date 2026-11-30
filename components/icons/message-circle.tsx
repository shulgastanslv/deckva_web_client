import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z"/>';
const s20 = '<path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z" fill="currentColor"/>';
const o16 = '<path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z"/>';
const s16 = '<path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message circle (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageCircleIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
