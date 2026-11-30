import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="8.16" cy="6.28" r="2.94"/><path d="M2.77 17.31 A5.39 4.65 0 0 1 13.55 17.31"/><path d="M16 5.55 L16 10.45 M13.55 8 L18.45 8"/>';
const s20 = '<circle cx="8.16" cy="6.28" r="2.94" fill="currentColor"/><path d="M2.77 17.31 A5.39 4.65 0 0 1 13.55 17.31 Z" fill="currentColor"/><path d="M16 5.55 L16 10.45 M13.55 8 L18.45 8"/>';
const o16 = '<circle cx="6.47" cy="4.87" r="2.35"/><path d="M2.16 13.69 A4.31 3.72 0 0 1 10.79 13.69"/><path d="M12.75 4.29 L12.75 8.21 M10.79 6.25 L14.71 6.25"/>';
const s16 = '<circle cx="6.47" cy="4.87" r="2.35" fill="currentColor"/><path d="M2.16 13.69 A4.31 3.72 0 0 1 10.79 13.69 Z" fill="currentColor"/><path d="M12.75 4.29 L12.75 8.21 M10.79 6.25 L14.71 6.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User round plus (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserRoundPlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
