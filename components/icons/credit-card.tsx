import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.65 5 L13.35 5 C17.34 5 18 5.66 18 9.52 L18 10.88 C18 15.18 17.34 16 13.35 16 L6.65 16 C2.66 16 2 15.18 2 10.88 L2 9.52 C2 5.66 2.66 5 6.65 5 Z"/><path d="M2 9 L18 9"/><path d="M5.5 12 L8 12"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M1 9 L19 9" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M5.5 12 L8 12" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.65 5 L13.35 5 C17.34 5 18 5.66 18 9.52 L18 10.88 C18 15.18 17.34 16 13.35 16 L6.65 16 C2.66 16 2 15.18 2 10.88 L2 9.52 C2 5.66 2.66 5 6.65 5 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.38 3.75 L10.61 3.75 C13.73 3.75 14.25 4.24 14.25 7.27 L14.25 8.63 C14.25 11.74 13.73 12.25 10.61 12.25 L5.38 12.25 C2.26 12.25 1.75 11.74 1.75 8.63 L1.75 7.27 C1.75 4.24 2.26 3.75 5.38 3.75 Z"/><path d="M1.75 6.75 L14.25 6.75"/><path d="M4.48 9.75 L6.43 9.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.95 6.75 L15.05 6.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M4.48 9.75 L6.43 9.75" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.38 3.75 L10.61 3.75 C13.73 3.75 14.25 4.24 14.25 7.27 L14.25 8.63 C14.25 11.74 13.73 12.25 10.61 12.25 L5.38 12.25 C2.26 12.25 1.75 11.74 1.75 8.63 L1.75 7.27 C1.75 4.24 2.26 3.75 5.38 3.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Credit card (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CreditCardIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
