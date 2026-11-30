import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.78 5 L12.21 5 C17.17 5 18 5.77 18 10.62 L18 11.37 C18 16.23 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.23 2 11.37 L2 10.62 C2 5.77 2.82 5 7.78 5 Z"/><path d="M18 9 L14.53 9 A1.86 1.86 0 0 0 14.53 13 L18 13"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M19.6 9 L14.53 9 A1.86 1.86 0 0 0 14.53 13 L19.6 13" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.78 5 L12.21 5 C17.17 5 18 5.77 18 10.62 L18 11.37 C18 16.23 17.17 17 12.21 17 L7.78 17 C2.82 17 2 16.23 2 11.37 L2 10.62 C2 5.77 2.82 5 7.78 5 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.27 3.75 L9.72 3.75 C13.60 3.75 14.25 4.42 14.25 8.47 L14.25 9.02 C14.25 13.07 13.60 13.75 9.72 13.75 L6.27 13.75 C2.39 13.75 1.75 13.07 1.75 9.02 L1.75 8.47 C1.75 4.42 2.39 3.75 6.27 3.75 Z"/><path d="M14.25 7.25 L11.54 7.25 A1.49 1.49 0 0 0 11.54 10.25 L14.25 10.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M15.53 7.25 L11.54 7.25 A1.49 1.49 0 0 0 11.54 10.25 L15.53 10.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.27 3.75 L9.72 3.75 C13.60 3.75 14.25 4.42 14.25 8.47 L14.25 9.02 C14.25 13.07 13.60 13.75 9.72 13.75 L6.27 13.75 C2.39 13.75 1.75 13.07 1.75 9.02 L1.75 8.47 C1.75 4.42 2.39 3.75 6.27 3.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Wallet (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WalletIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
