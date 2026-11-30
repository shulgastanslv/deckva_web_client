import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.83 3 L13.16 3 C17.31 3 18 3.64 18 7.53 L18 8.46 C18 12.35 17.31 13 13.16 13 L9.83 13 C5.68 13 5 12.35 5 8.46 L5 7.53 C5 3.64 5.68 3 9.83 3 Z"/><path d="M8.12 6.65 L10.80 8.59 A1.13 1.13 0 0 0 12.19 8.59 L14.88 6.65"/><path d="M2 7.39 L2 13.8 A3.09 3.09 0 0 0 5 17 L14.62 17"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.12 6.65 L10.80 8.59 A1.13 1.13 0 0 0 12.19 8.59 L14.88 6.65" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M9.83 3 L13.16 3 C17.31 3 18 3.64 18 7.53 L18 8.46 C18 12.35 17.31 13 13.16 13 L9.83 13 C5.68 13 5 12.35 5 8.46 L5 7.53 C5 3.64 5.68 3 9.83 3 Z" fill="currentColor"/></g><path d="M2 7.39 L2 13.8 A3.09 3.09 0 0 0 5 17 L14.62 17"/>';
const o16 = '<path d="M7.97 2.25 L10.53 2.25 C13.72 2.25 14.25 2.79 14.25 6.10 L14.25 6.89 C14.25 10.20 13.72 10.75 10.53 10.75 L7.97 10.75 C4.77 10.75 4.25 10.20 4.25 6.89 L4.25 6.10 C4.25 2.79 4.77 2.25 7.97 2.25 Z"/><path d="M6.65 5.36 L8.71 7.00 A0.90 0.90 0 0 0 9.78 7.00 L11.85 5.36"/><path d="M1.75 5.98 L1.75 11.35 A2.47 2.47 0 0 0 4.25 13.75 L11.65 13.75"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.65 5.36 L8.71 7.00 A0.90 0.90 0 0 0 9.78 7.00 L11.85 5.36" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.97 2.25 L10.53 2.25 C13.72 2.25 14.25 2.79 14.25 6.10 L14.25 6.89 C14.25 10.20 13.72 10.75 10.53 10.75 L7.97 10.75 C4.77 10.75 4.25 10.20 4.25 6.89 L4.25 6.10 C4.25 2.79 4.77 2.25 7.97 2.25 Z" fill="currentColor"/></g><path d="M1.75 5.98 L1.75 11.35 A2.47 2.47 0 0 0 4.25 13.75 L11.65 13.75"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mails (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MailsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
