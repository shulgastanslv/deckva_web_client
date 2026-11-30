import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.53 3.29 A15.88 15.88 0 0 1 16.46 3.29 Q17.91 4.03 17.11 5.49 L10.89 16.25 Q10 17.91 9.10 16.25 L2.88 5.49 Q2.08 4.03 3.53 3.29 Z"/><path d="M4.01 7.42 A11.98 11.98 0 0 1 15.98 7.42"/><circle cx="10" cy="10.55" r="1.50" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2.42 8.27 A11.98 11.98 0 0 1 17.58 8.27" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10" cy="10.55" r="1.50" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M3.53 3.29 A15.88 15.88 0 0 1 16.46 3.29 Q17.91 4.03 17.11 5.49 L10.89 16.25 Q10 17.91 9.10 16.25 L2.88 5.49 Q2.08 4.03 3.53 3.29 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.82 2.63 A12.70 12.70 0 0 1 13.17 2.63 Q14.33 3.22 13.68 4.39 L8.71 13.00 Q8 14.33 7.28 13.00 L2.31 4.39 Q1.66 3.22 2.82 2.63 Z"/><path d="M3.21 5.94 A9.58 9.58 0 0 1 12.78 5.94"/><circle cx="8" cy="8.44" r="1.20" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.93 6.61 A9.58 9.58 0 0 1 14.06 6.61" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8" cy="8.44" r="1.20" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.82 2.63 A12.70 12.70 0 0 1 13.17 2.63 Q14.33 3.22 13.68 4.39 L8.71 13.00 Q8 14.33 7.28 13.00 L2.31 4.39 Q1.66 3.22 2.82 2.63 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Pizza (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PizzaIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
