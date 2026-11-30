import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2 2.44 L18 17.56" stroke="#000" stroke-width="4.75" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A7.98 7.98 0 0 1 10 2.44 A8.66 8.66 0 0 1 16 5.00 L17.39 6.39 M18 2.44 L18 4.94 C18 6.08 17.07 7 15.94 7 L13.42 7 M18 10 A7.98 7.98 0 0 1 10 17.56 A8.66 8.66 0 0 1 4 14.99 L2.60 13.60 M6.57 13 L4.05 13 C2.92 13 2 13.91 2 15.05 L2 17.56"/></g><path d="M2 2.44 L18 17.56"/>';
const o16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.75 1.60 L14.25 14.39" stroke="#000" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.75 8 A6.38 6.38 0 0 1 8 1.60 A6.93 6.93 0 0 1 12.68 3.65 L13.77 4.76 M14.25 1.60 L14.25 3.60 C14.25 4.51 13.53 5.25 12.64 5.25 L10.67 5.25 M14.25 8 A6.38 6.38 0 0 1 8 14.39 A6.93 6.93 0 0 1 3.31 12.34 L2.22 11.23 M5.32 10.75 L3.35 10.75 C2.47 10.75 1.75 11.48 1.75 12.39 L1.75 14.39"/></g><path d="M1.75 1.60 L14.25 14.39"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Refresh cw off (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RefreshCwOffIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
