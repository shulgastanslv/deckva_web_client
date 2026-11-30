import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2.65 2.65 L17.34 17.34" stroke="#000" stroke-width="5.25" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 1.86 L10 9.21 M14.55 5.36 A7.08 7.08 0 1 1 5.44 5.36"/></g><path d="M2.65 2.65 L17.34 17.34"/>';
const o16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M2.37 2.12 L14.12 13.87" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.25 1.49 L8.25 7.37 M11.89 4.29 A5.66 5.66 0 1 1 4.60 4.29"/></g><path d="M2.37 2.12 L14.12 13.87"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Power off (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PowerOffIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
