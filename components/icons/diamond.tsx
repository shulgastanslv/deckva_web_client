import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M11.32 3.06 L16.65 8.38 A2.28 2.28 0 0 1 16.65 11.61 L11.32 16.93 A2.28 2.28 0 0 1 8.10 16.93 L2.77 11.61 A2.28 2.28 0 0 1 2.77 8.38 L8.10 3.06 A2.28 2.28 0 0 1 11.32 3.06 Z"/>';
const s20 = '<path d="M11.32 3.06 L16.65 8.38 A2.28 2.28 0 0 1 16.65 11.61 L11.32 16.93 A2.28 2.28 0 0 1 8.10 16.93 L2.77 11.61 A2.28 2.28 0 0 1 2.77 8.38 L8.10 3.06 A2.28 2.28 0 0 1 11.32 3.06 Z" fill="currentColor"/>';
const o16 = '<path d="M9.06 2.45 L13.32 6.71 A1.82 1.82 0 0 1 13.32 9.29 L9.06 13.55 A1.82 1.82 0 0 1 6.48 13.55 L2.22 9.29 A1.82 1.82 0 0 1 2.22 6.71 L6.48 2.45 A1.82 1.82 0 0 1 9.06 2.45 Z"/>';
const s16 = '<path d="M9.06 2.45 L13.32 6.71 A1.82 1.82 0 0 1 13.32 9.29 L9.06 13.55 A1.82 1.82 0 0 1 6.48 13.55 L2.22 9.29 A1.82 1.82 0 0 1 2.22 6.71 L6.48 2.45 A1.82 1.82 0 0 1 9.06 2.45 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Diamond (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DiamondIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
