import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.02 A5.98 5.98 0 0 0 17.98 10 A7.98 7.98 0 1 1 10 2.02 Z"/><path d="M15.41 2.02 Q15.8 4.20 17.98 4.58 Q15.8 4.97 15.41 7.15 Q15.03 4.97 12.85 4.58 Q15.03 4.20 15.41 2.02 Z" fill="currentColor"/>';
const s20 = '<path d="M10 2.02 A5.98 5.98 0 0 0 17.98 10 A7.98 7.98 0 1 1 10 2.02 Z" fill="currentColor"/><path d="M15.41 2.02 Q15.8 4.20 17.98 4.58 Q15.8 4.97 15.41 7.15 Q15.03 4.97 12.85 4.58 Q15.03 4.20 15.41 2.02 Z" fill="currentColor"/>';
const o16 = '<path d="M8 1.61 A4.78 4.78 0 0 0 14.38 8 A6.38 6.38 0 1 1 8 1.61 Z"/><path d="M12.33 1.61 Q12.64 3.36 14.38 3.66 Q12.64 3.97 12.33 5.72 Q12.02 3.97 10.28 3.66 Q12.02 3.36 12.33 1.61 Z" fill="currentColor"/>';
const s16 = '<path d="M8 1.61 A4.78 4.78 0 0 0 14.38 8 A6.38 6.38 0 1 1 8 1.61 Z" fill="currentColor"/><path d="M12.33 1.61 Q12.64 3.36 14.38 3.66 Q12.64 3.97 12.33 5.72 Q12.02 3.97 10.28 3.66 Q12.02 3.36 12.33 1.61 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Moon star (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MoonStarIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
