import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.17 8 L17.82 8"/><path d="M3.45 8 L4.47 14.88 A2.04 2.04 0 0 0 6.28 17 L13.71 17 A2.04 2.04 0 0 0 15.53 14.88 L16.55 8"/><path d="M7 10.91 L7 14.35 M13 10.91 L13 14.35"/><path d="M6 8 L6 5.04 A2.29 2.29 0 0 1 7.6 3 L12.4 3 A2.29 2.29 0 0 1 14 5.04 L14 8"/>';
const s20 = '<path d="M2.17 8 L17.82 8"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7 10.91 L7 14.35 M13 10.91 L13 14.35" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.45 8 L4.47 14.88 A2.04 2.04 0 0 0 6.28 17 L13.71 17 A2.04 2.04 0 0 0 15.53 14.88 L16.55 8 Z" fill="currentColor"/></g><path d="M6 8 L6 5.04 A2.29 2.29 0 0 1 7.6 3 L12.4 3 A2.29 2.29 0 0 1 14 5.04 L14 8"/>';
const o16 = '<path d="M1.69 6.75 L14.31 6.75"/><path d="M2.71 6.75 L3.52 12.10 A1.63 1.63 0 0 0 5.03 13.75 L10.96 13.75 A1.63 1.63 0 0 0 12.47 12.10 L13.29 6.75"/><path d="M5.75 9.01 L5.75 11.69 M10.25 9.01 L10.25 11.69"/><path d="M4.75 6.75 L4.75 4.09 A1.83 1.83 0 0 1 6.2 2.25 L9.8 2.25 A1.83 1.83 0 0 1 11.25 4.09 L11.25 6.75"/>';
const s16 = '<path d="M1.69 6.75 L14.31 6.75"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.75 9.01 L5.75 11.69 M10.25 9.01 L10.25 11.69" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.71 6.75 L3.52 12.10 A1.63 1.63 0 0 0 5.03 13.75 L10.96 13.75 A1.63 1.63 0 0 0 12.47 12.10 L13.29 6.75 Z" fill="currentColor"/></g><path d="M4.75 6.75 L4.75 4.09 A1.83 1.83 0 0 1 6.2 2.25 L9.8 2.25 A1.83 1.83 0 0 1 11.25 4.09 L11.25 6.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Shopping basket (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ShoppingBasketIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
