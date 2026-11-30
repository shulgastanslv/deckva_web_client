import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.5 4 L15.5 4 A2.5 2.5 0 0 1 18 6.5 L18 7.75 A2.25 2.25 0 0 0 18 12.25 L18 13.5 A2.5 2.5 0 0 1 15.5 16 L4.5 16 A2.5 2.5 0 0 1 2 13.5 L2 12.25 A2.25 2.25 0 0 0 2 7.75 L2 6.5 A2.5 2.5 0 0 1 4.5 4 Z"/><path d="M10 7.75 L10 12.25 M7.75 10 L12.25 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 7.75 L10 12.25 M7.75 10 L12.25 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.5 4 L15.5 4 A2.5 2.5 0 0 1 18 6.5 L18 7.75 A2.25 2.25 0 0 0 18 12.25 L18 13.5 A2.5 2.5 0 0 1 15.5 16 L4.5 16 A2.5 2.5 0 0 1 2 13.5 L2 12.25 A2.25 2.25 0 0 0 2 7.75 L2 6.5 A2.5 2.5 0 0 1 4.5 4 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.78 3.25 L12.37 3.25 A2 2 0 0 1 14.25 5.33 L14.25 6.37 A1.8 1.8 0 0 0 14.25 9.93 L14.25 10.87 A2 2 0 0 1 12.37 12.75 L3.78 12.75 A2 2 0 0 1 1.75 10.87 L1.75 9.93 A1.8 1.8 0 0 0 1.75 6.37 L1.75 5.33 A2 2 0 0 1 3.78 3.25 Z"/><path d="M8.25 6.37 L8.25 9.93 M6.42 8.25 L9.93 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 6.37 L8.25 9.93 M6.42 8.25 L9.93 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.78 3.25 L12.37 3.25 A2 2 0 0 1 14.25 5.33 L14.25 6.37 A1.8 1.8 0 0 0 14.25 9.93 L14.25 10.87 A2 2 0 0 1 12.37 12.75 L3.78 12.75 A2 2 0 0 1 1.75 10.87 L1.75 9.93 A1.8 1.8 0 0 0 1.75 6.37 L1.75 5.33 A2 2 0 0 1 3.78 3.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Ticket plus (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TicketPlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
