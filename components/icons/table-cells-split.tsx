import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.4 2 L15.6 2 A2.4 2.4 0 0 1 18 4.45 L18 14.61 A2.4 2.4 0 0 1 15.6 17 L4.4 17 A2.4 2.4 0 0 1 2 14.61 L2 4.45 A2.4 2.4 0 0 1 4.4 2 Z"/><path d="M2 8 L18 8 M10 8 L10 17 M7.06 10.38 L5.89 11.54 C5.36 12.07 5.36 12.92 5.89 13.45 L7.06 14.61 M12.93 10.38 L14.10 11.54 C14.63 12.07 14.63 12.92 14.10 13.45 L12.93 14.61"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M0.4 8 L19.6 8 M10 8 L10 18.6 M7.06 10.38 L5.89 11.54 C5.36 12.07 5.36 12.92 5.89 13.45 L7.06 14.61 M12.93 10.38 L14.10 11.54 C14.63 12.07 14.63 12.92 14.10 13.45 L12.93 14.61" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.4 2 L15.6 2 A2.4 2.4 0 0 1 18 4.45 L18 14.61 A2.4 2.4 0 0 1 15.6 17 L4.4 17 A2.4 2.4 0 0 1 2 14.61 L2 4.45 A2.4 2.4 0 0 1 4.4 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.7 1.75 L12.45 1.75 A1.92 1.92 0 0 1 14.25 3.79 L14.25 11.89 A1.92 1.92 0 0 1 12.45 13.75 L3.7 13.75 A1.92 1.92 0 0 1 1.75 11.89 L1.75 3.79 A1.92 1.92 0 0 1 3.7 1.75 Z"/><path d="M1.75 6.75 L14.25 6.75 M8.25 6.75 L8.25 13.75 M5.86 8.60 L4.91 9.50 C4.48 9.91 4.48 10.58 4.91 10.99 L5.86 11.89 M10.45 8.60 L11.33 9.50 C11.72 9.91 11.72 10.58 11.33 10.99 L10.45 11.89"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.47 6.75 L15.53 6.75 M8.25 6.75 L8.25 15.03 M5.86 8.60 L4.91 9.50 C4.48 9.91 4.48 10.58 4.91 10.99 L5.86 11.89 M10.45 8.60 L11.33 9.50 C11.72 9.91 11.72 10.58 11.33 10.99 L10.45 11.89" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.7 1.75 L12.45 1.75 A1.92 1.92 0 0 1 14.25 3.79 L14.25 11.89 A1.92 1.92 0 0 1 12.45 13.75 L3.7 13.75 A1.92 1.92 0 0 1 1.75 11.89 L1.75 3.79 A1.92 1.92 0 0 1 3.7 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Table cells split (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TableCellsSplitIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
