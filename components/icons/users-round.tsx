import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.5" cy="6.25" r="3"/><path d="M1.75 17.5 A5.75 5 0 0 1 13.25 17.5"/><path d="M13.5 2.75 A3.25 3.25 0 0 1 13.5 9.25 M15.75 12.75 C17.25 13.6 18.25 15.3 18.25 17.5"/>';
const s20 = '<circle cx="7.5" cy="6.25" r="3" fill="currentColor"/><path d="M1.75 17.5 A5.75 5 0 0 1 13.25 17.5 Z" fill="currentColor"/><path d="M13.5 2.75 A3.25 3.25 0 0 1 13.5 9.25 M15.75 12.75 C17.25 13.6 18.25 15.3 18.25 17.5"/>';
const o16 = '<circle cx="6" cy="5" r="2.4"/><path d="M1.4 14 A4.6 4 0 0 1 10.6 14"/><path d="M10.8 2.2 A2.6 2.6 0 0 1 10.8 7.4 M12.6 10.2 C13.8 10.88 14.6 12.24 14.6 14"/>';
const s16 = '<circle cx="6" cy="5" r="2.4" fill="currentColor"/><path d="M1.4 14 A4.6 4 0 0 1 10.6 14 Z" fill="currentColor"/><path d="M10.8 2.2 A2.6 2.6 0 0 1 10.8 7.4 M12.6 10.2 C13.8 10.88 14.6 12.24 14.6 14"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Users round (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UsersRoundIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
