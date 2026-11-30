import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.74 13.30 L3.04 10.99 A1.02 1.02 0 0 1 3.34 10.40 L9.66 4.08 A2.39 2.39 0 0 1 13.04 4.08 L13.37 4.40 A2.39 2.39 0 0 1 13.37 7.79 L7.04 14.11 A1.02 1.02 0 0 1 6.45 14.40 L4.15 14.71 A1.25 1.25 0 0 1 2.74 13.30 Z"/><path d="M9.86 5.97 L11.47 7.59"/><path d="M10.57 18 L17.98 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9.86 5.97 L11.47 7.59" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.74 13.30 L3.04 10.99 A1.02 1.02 0 0 1 3.34 10.40 L9.66 4.08 A2.39 2.39 0 0 1 13.04 4.08 L13.37 4.40 A2.39 2.39 0 0 1 13.37 7.79 L7.04 14.11 A1.02 1.02 0 0 1 6.45 14.40 L4.15 14.71 A1.25 1.25 0 0 1 2.74 13.30 Z" fill="currentColor"/></g><path d="M10.57 18 L17.98 18"/>';
const o16 = '<path d="M2.19 10.49 L2.43 8.64 A0.82 0.82 0 0 1 2.67 8.17 L7.73 3.11 A1.91 1.91 0 0 1 10.43 3.11 L10.69 3.37 A1.91 1.91 0 0 1 10.69 6.08 L5.63 11.14 A0.82 0.82 0 0 1 5.16 11.37 L3.32 11.61 A1.00 1.00 0 0 1 2.19 10.49 Z"/><path d="M7.89 4.63 L9.18 5.92"/><path d="M8.45 14.25 L14.38 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.89 4.63 L9.18 5.92" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2.19 10.49 L2.43 8.64 A0.82 0.82 0 0 1 2.67 8.17 L7.73 3.11 A1.91 1.91 0 0 1 10.43 3.11 L10.69 3.37 A1.91 1.91 0 0 1 10.69 6.08 L5.63 11.14 A0.82 0.82 0 0 1 5.16 11.37 L3.32 11.61 A1.00 1.00 0 0 1 2.19 10.49 Z" fill="currentColor"/></g><path d="M8.45 14.25 L14.38 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Pen line (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PenLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
