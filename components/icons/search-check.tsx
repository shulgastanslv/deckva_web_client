import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="8.59" cy="8.59" r="7.01"/><path d="M13.93 13.93 L17.57 17.57"/><path d="M5.78 8.87 L6.87 9.95 C7.35 10.44 8.15 10.44 8.63 9.95 L11.68 6.91"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.78 8.87 L6.87 9.95 C7.35 10.44 8.15 10.44 8.63 9.95 L11.68 6.91" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.57 8.59 A7.01 7.01 0 1 0 15.61 8.59 A7.01 7.01 0 1 0 1.57 8.59 Z" fill="currentColor"/></g><path d="M13.93 13.93 L17.57 17.57"/>';
const o16 = '<circle cx="6.87" cy="6.87" r="5.61"/><path d="M11.14 11.14 L14.06 14.06"/><path d="M4.63 7.10 L5.49 7.96 C5.88 8.35 6.52 8.35 6.91 7.96 L9.34 5.53"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.63 7.10 L5.49 7.96 C5.88 8.35 6.52 8.35 6.91 7.96 L9.34 5.53" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.26 6.87 A5.61 5.61 0 1 0 12.49 6.87 A5.61 5.61 0 1 0 1.26 6.87 Z" fill="currentColor"/></g><path d="M11.14 11.14 L14.06 14.06"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Search check (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SearchCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
