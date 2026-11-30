import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.75" cy="6.25" r="3"/><path d="M2.25 17.5 A5.5 4.75 0 0 1 13.25 17.5"/><path d="M13.25 8.25 L14.21 9.21 C14.64 9.64 15.35 9.64 15.78 9.21 L18.25 6.75"/>';
const s20 = '<circle cx="7.75" cy="6.25" r="3" fill="currentColor"/><path d="M2.25 17.5 A5.5 4.75 0 0 1 13.25 17.5 Z" fill="currentColor"/><path d="M13.25 8.25 L14.21 9.21 C14.64 9.64 15.35 9.64 15.78 9.21 L18.25 6.75"/>';
const o16 = '<circle cx="6.2" cy="5" r="2.4"/><path d="M1.8 14 A4.4 3.8 0 0 1 10.6 14"/><path d="M10.6 6.6 L11.37 7.37 C11.71 7.71 12.28 7.71 12.63 7.37 L14.6 5.4"/>';
const s16 = '<circle cx="6.2" cy="5" r="2.4" fill="currentColor"/><path d="M1.8 14 A4.4 3.8 0 0 1 10.6 14 Z" fill="currentColor"/><path d="M10.6 6.6 L11.37 7.37 C11.71 7.71 12.28 7.71 12.63 7.37 L14.6 5.4"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** User round check (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UserRoundCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
