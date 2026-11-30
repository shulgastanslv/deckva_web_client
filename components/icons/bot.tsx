import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.71 5 L11.29 5 C16.68 5 17.56 5.91 17.56 11.41 L17.56 11.58 C17.56 17.09 16.68 18 11.29 18 L8.71 18 C3.31 18 2.44 17.09 2.44 11.58 L2.44 11.41 C2.44 5.91 3.31 5 8.71 5 Z"/><path d="M10 5 L10 2.15"/><path d="M7 10.31 L7 12.38 M13 10.31 L13 12.38"/>';
const s20 = '<path d="M10 5 L10 2.15"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7 10.31 L7 12.38 M13 10.31 L13 12.38" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.71 5 L11.29 5 C16.68 5 17.56 5.91 17.56 11.41 L17.56 11.58 C17.56 17.09 16.68 18 11.29 18 L8.71 18 C3.31 18 2.44 17.09 2.44 11.58 L2.44 11.41 C2.44 5.91 3.31 5 8.71 5 Z" fill="currentColor"/></g>';
const o16 = '<path d="M7.17 4.25 L9.11 4.25 C13.19 4.25 13.89 4.95 13.89 9.18 L13.89 9.31 C13.89 13.55 13.19 14.25 9.11 14.25 L7.17 14.25 C2.80 14.25 2.10 13.55 2.10 9.31 L2.10 9.18 C2.10 4.95 2.80 4.25 7.17 4.25 Z"/><path d="M8.25 4.25 L8.25 1.97"/><path d="M5.75 8.34 L5.75 9.93 M10.25 8.34 L10.25 9.93"/>';
const s16 = '<path d="M8.25 4.25 L8.25 1.97"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.75 8.34 L5.75 9.93 M10.25 8.34 L10.25 9.93" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.17 4.25 L9.11 4.25 C13.19 4.25 13.89 4.95 13.89 9.18 L13.89 9.31 C13.89 13.55 13.19 14.25 9.11 14.25 L7.17 14.25 C2.80 14.25 2.10 13.55 2.10 9.31 L2.10 9.18 C2.10 4.95 2.80 4.25 7.17 4.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bot (AI). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BotIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
