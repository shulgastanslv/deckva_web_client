import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.21 L18 9.21 C18 14.17 17.23 15 12.57 15 L7.73 15 A1.71 1.71 0 0 0 6.67 15.36 L4.57 16.99 A1.58 1.58 0 0 1 2 15.74 L2 8.21 C2 2.88 2.88 2 8.2 2 Z"/><path d="M8.28 5.71 L7.02 6.97 C6.46 7.53 6.46 8.49 7.02 9.09 L8.28 10.43 M6.60 8 L11.42 8 A2.56 2.56 0 0 1 14 10.73 L14 11.34"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.28 5.71 L7.02 6.97 C6.46 7.53 6.46 8.49 7.02 9.09 L8.28 10.43 M6.60 8 L11.42 8 A2.56 2.56 0 0 1 14 10.73 L14 11.34" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.21 L18 9.21 C18 14.17 17.23 15 12.57 15 L7.73 15 A1.71 1.71 0 0 0 6.67 15.36 L4.57 16.99 A1.58 1.58 0 0 1 2 15.74 L2 8.21 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.65 1.75 L9.50 1.75 C13.59 1.75 14.25 2.41 14.25 6.41 L14.25 7.20 C14.25 11.10 13.67 11.75 10.11 11.75 L6.28 11.75 A1.36 1.36 0 0 0 5.45 12.03 L3.78 13.34 A1.27 1.27 0 0 1 1.75 12.34 L1.75 6.41 C1.75 2.41 2.44 1.75 6.65 1.75 Z"/><path d="M6.72 4.53 L5.73 5.47 C5.28 5.90 5.28 6.63 5.73 7.11 L6.72 8.16 M5.39 6.25 L9.21 6.25 A2.05 2.05 0 0 1 11.25 8.40 L11.25 8.88"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.72 4.53 L5.73 5.47 C5.28 5.90 5.28 6.63 5.73 7.11 L6.72 8.16 M5.39 6.25 L9.21 6.25 A2.05 2.05 0 0 1 11.25 8.40 L11.25 8.88" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.65 1.75 L9.50 1.75 C13.59 1.75 14.25 2.41 14.25 6.41 L14.25 7.20 C14.25 11.10 13.67 11.75 10.11 11.75 L6.28 11.75 A1.36 1.36 0 0 0 5.45 12.03 L3.78 13.34 A1.27 1.27 0 0 1 1.75 12.34 L1.75 6.41 C1.75 2.41 2.44 1.75 6.65 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message square reply (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageSquareReplyIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
