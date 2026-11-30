import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.50 5 L13.49 5 C17.36 5 18 5.66 18 9.65 L18 11.35 C18 15.34 17.36 16 13.49 16 L6.50 16 C2.64 16 2 15.34 2 11.35 L2 9.65 C2 5.66 2.64 5 6.50 5 Z"/><circle cx="10" cy="10.5" r="2.25"/><circle cx="5.39" cy="10.5" r="0.95" fill="currentColor" stroke="none"/><circle cx="14.60" cy="10.5" r="0.95" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.81 10.5 A2.25 2.25 0 1 0 12.18 10.5 A2.25 2.25 0 1 0 7.81 10.5 Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="5.39" cy="10.5" r="0.95" fill="#000"/><circle cx="14.60" cy="10.5" r="0.95" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M6.50 5 L13.49 5 C17.36 5 18 5.66 18 9.65 L18 11.35 C18 15.34 17.36 16 13.49 16 L6.50 16 C2.64 16 2 15.34 2 11.35 L2 9.65 C2 5.66 2.64 5 6.50 5 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.05 3.75 L10.94 3.75 C14.21 3.75 14.75 4.26 14.75 7.34 L14.75 8.65 C14.75 11.74 14.21 12.25 10.94 12.25 L5.05 12.25 C1.79 12.25 1.25 11.74 1.25 8.65 L1.25 7.34 C1.25 4.26 1.79 3.75 5.05 3.75 Z"/><circle cx="8" cy="8" r="1.8"/><circle cx="4.11" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="11.88" cy="8" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.15 8 A1.8 1.8 0 1 0 9.84 8 A1.8 1.8 0 1 0 6.15 8 Z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="4.11" cy="8" r="1" fill="#000"/><circle cx="11.88" cy="8" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M5.05 3.75 L10.94 3.75 C14.21 3.75 14.75 4.26 14.75 7.34 L14.75 8.65 C14.75 11.74 14.21 12.25 10.94 12.25 L5.05 12.25 C1.79 12.25 1.25 11.74 1.25 8.65 L1.25 7.34 C1.25 4.26 1.79 3.75 5.05 3.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Banknote (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BanknoteIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
