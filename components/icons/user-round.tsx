import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="9.73" cy="5.73" r="3.46"/><path d="M3.06 18.26 A6.66 5.6 0 0 1 16.4 18.26"/>';
const s20 = '<circle cx="9.73" cy="5.73" r="3.46" fill="currentColor"/><path d="M3.06 18.26 A6.66 5.6 0 0 1 16.4 18.26 Z" fill="currentColor"/>';
const o16 = '<circle cx="7.78" cy="4.58" r="2.77"/><path d="M2.45 14.61 A5.33 4.48 0 0 1 13.12 14.61"/>';
const s16 = '<circle cx="7.78" cy="4.58" r="2.77" fill="currentColor"/><path d="M2.45 14.61 A5.33 4.48 0 0 1 13.12 14.61 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User round (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserRoundIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
