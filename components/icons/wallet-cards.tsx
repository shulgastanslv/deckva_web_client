import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.17 6 L12.30 6 C17.04 6 18 6.76 18 11.47 L18 12.52 C18 17.23 17.04 18 12.30 18 L7.17 18 C2.71 18 2 17.23 2 12.52 L2 11.47 C2 6.76 2.71 6 7.17 6 Z"/><path d="M18 10 L14.17 10 A1.86 1.86 0 0 0 14.17 14 L18 14"/><path d="M4 6 L4 4.13 A2.13 2.13 0 0 1 6.08 2 L13.91 2 A2.13 2.13 0 0 1 16 4.13 L16 6"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M19.6 10 L14.17 10 A1.86 1.86 0 0 0 14.17 14 L19.6 14" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.17 6 L12.30 6 C17.04 6 18 6.76 18 11.47 L18 12.52 C18 17.23 17.04 18 12.30 18 L7.17 18 C2.71 18 2 17.23 2 12.52 L2 11.47 C2 6.76 2.71 6 7.17 6 Z" fill="currentColor"/></g><path d="M4 6 L4 4.13 A2.13 2.13 0 0 1 6.08 2 L13.91 2 A2.13 2.13 0 0 1 16 4.13 L16 6"/>';
const o16 = '<path d="M5.89 4.75 L10.17 4.75 C13.77 4.75 14.25 5.41 14.25 9.17 L14.25 9.83 C14.25 13.58 13.77 14.25 10.17 14.25 L5.89 14.25 C2.28 14.25 1.75 13.58 1.75 9.83 L1.75 9.17 C1.75 5.41 2.28 4.75 5.89 4.75 Z"/><path d="M14.25 8.25 L11.72 8.25 A1.49 1.49 0 0 0 11.72 10.75 L14.25 10.75"/><path d="M3.25 4.75 L3.25 3.35 A1.70 1.70 0 0 1 4.98 1.75 L11.51 1.75 A1.70 1.70 0 0 1 13.25 3.35 L13.25 4.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M15.53 8.25 L11.72 8.25 A1.49 1.49 0 0 0 11.72 10.75 L15.53 10.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.89 4.75 L10.17 4.75 C13.77 4.75 14.25 5.41 14.25 9.17 L14.25 9.83 C14.25 13.58 13.77 14.25 10.17 14.25 L5.89 14.25 C2.28 14.25 1.75 13.58 1.75 9.83 L1.75 9.17 C1.75 5.41 2.28 4.75 5.89 4.75 Z" fill="currentColor"/></g><path d="M3.25 4.75 L3.25 3.35 A1.70 1.70 0 0 1 4.98 1.75 L11.51 1.75 A1.70 1.70 0 0 1 13.25 3.35 L13.25 4.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Wallet cards (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WalletCardsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
