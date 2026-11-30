import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.5 4 L15.5 4 A2.5 2.5 0 0 1 18 6.5 L18 7.75 A2.25 2.25 0 0 0 18 12.25 L18 13.5 A2.5 2.5 0 0 1 15.5 16 L4.5 16 A2.5 2.5 0 0 1 2 13.5 L2 12.25 A2.25 2.25 0 0 0 2 7.75 L2 6.5 A2.5 2.5 0 0 1 4.5 4 Z"/><path d="M7.75 7.75 L12.25 12.25 M12.25 7.75 L7.75 12.25"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.75 7.75 L12.25 12.25 M12.25 7.75 L7.75 12.25" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.5 4 L15.5 4 A2.5 2.5 0 0 1 18 6.5 L18 7.75 A2.25 2.25 0 0 0 18 12.25 L18 13.5 A2.5 2.5 0 0 1 15.5 16 L4.5 16 A2.5 2.5 0 0 1 2 13.5 L2 12.25 A2.25 2.25 0 0 0 2 7.75 L2 6.5 A2.5 2.5 0 0 1 4.5 4 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.70 3.25 L12.29 3.25 A2 2 0 0 1 14.25 5.22 L14.25 6.21 A1.8 1.8 0 0 0 14.25 9.78 L14.25 10.77 A2 2 0 0 1 12.29 12.75 L3.70 12.75 A2 2 0 0 1 1.75 10.77 L1.75 9.78 A1.8 1.8 0 0 0 1.75 6.21 L1.75 5.22 A2 2 0 0 1 3.70 3.25 Z"/><path d="M6.24 6.21 L9.75 9.78 M9.75 6.21 L6.24 9.78"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.24 6.21 L9.75 9.78 M9.75 6.21 L6.24 9.78" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.70 3.25 L12.29 3.25 A2 2 0 0 1 14.25 5.22 L14.25 6.21 A1.8 1.8 0 0 0 14.25 9.78 L14.25 10.77 A2 2 0 0 1 12.29 12.75 L3.70 12.75 A2 2 0 0 1 1.75 10.77 L1.75 9.78 A1.8 1.8 0 0 0 1.75 6.21 L1.75 5.22 A2 2 0 0 1 3.70 3.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Ticket x (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TicketXIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
