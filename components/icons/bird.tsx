import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M15.99 6.09 L18.07 6.87 L15.99 8.18 C15.99 12.61 13.12 16 8.43 16 L2.96 16 A0.88 0.88 0 0 1 2.33 14.48 L6.61 10.26 C8.17 8.70 9.21 7.66 10.26 5.57 A3.12 3.12 0 0 1 15.99 6.09 Z"/><path d="M7.39 12.35 C9.47 12.87 11.56 12.09 12.34 10.26"/><circle cx="13.38" cy="6.35" r="0.93" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.39 12.35 C9.47 12.87 11.56 12.09 12.34 10.26" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="13.38" cy="6.35" r="0.93" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M15.99 6.09 L18.07 6.87 L15.99 8.18 C15.99 12.61 13.12 16 8.43 16 L2.96 16 A0.88 0.88 0 0 1 2.33 14.48 L6.61 10.26 C8.17 8.70 9.21 7.66 10.26 5.57 A3.12 3.12 0 0 1 15.99 6.09 Z" fill="currentColor"/></g>';
const o16 = '<path d="M12.79 4.82 L14.46 5.45 L12.79 6.49 C12.79 10.04 10.50 12.75 6.74 12.75 L2.37 12.75 A0.70 0.70 0 0 1 1.87 11.54 L5.29 8.16 C6.54 6.91 7.37 6.07 8.20 4.41 A2.50 2.50 0 0 1 12.79 4.82 Z"/><path d="M5.91 9.83 C7.58 10.24 9.25 9.62 9.87 8.16"/><circle cx="10.71" cy="5.03" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.91 9.83 C7.58 10.24 9.25 9.62 9.87 8.16" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10.71" cy="5.03" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M12.79 4.82 L14.46 5.45 L12.79 6.49 C12.79 10.04 10.50 12.75 6.74 12.75 L2.37 12.75 A0.70 0.70 0 0 1 1.87 11.54 L5.29 8.16 C6.54 6.91 7.37 6.07 8.20 4.41 A2.50 2.50 0 0 1 12.79 4.82 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bird (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BirdIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
