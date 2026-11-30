import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z"/><path d="M7.81 7.81 C7.81 6.44 8.90 5.62 10 5.62 C11.09 5.62 12.18 6.44 12.18 7.81 C12.18 9.34 10 9.56 10 11.09"/><circle cx="10" cy="13.82" r="1.14" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.81 7.81 C7.81 6.44 8.90 5.62 10 5.62 C11.09 5.62 12.18 6.44 12.18 7.81 C12.18 9.34 10 9.56 10 11.09" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10" cy="13.82" r="1.14" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.83 13.38 A7.92 7.92 0 1 1 6.61 17.16 L3.16 18.03 A0.92 0.92 0 0 1 1.96 16.83 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z"/><path d="M6.25 6.25 C6.25 5.15 7.12 4.50 8 4.50 C8.87 4.50 9.74 5.15 9.74 6.25 C9.74 7.47 8 7.65 8 8.87"/><circle cx="8" cy="11.06" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.25 6.25 C6.25 5.15 7.12 4.50 8 4.50 C8.87 4.50 9.74 5.15 9.74 6.25 C9.74 7.47 8 7.65 8 8.87" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8" cy="11.06" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.27 10.71 A6.34 6.34 0 1 1 5.28 13.72 L2.53 14.42 A0.74 0.74 0 0 1 1.57 13.46 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message circle question (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageCircleQuestionIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
