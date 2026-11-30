import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 1.75 L10 1.75 C14.29 1.75 15 2.46 15 6.75 L15 12.75 C15 17.04 14.29 17.75 10 17.75 L10 17.75 C5.71 17.75 5 17.04 5 12.75 L5 6.75 C5 2.46 5.71 1.75 10 1.75 Z"/><path d="M10.75 6.25 L8.50 9.61 C8.39 9.77 8.51 10 8.71 10 L11.28 10 C11.48 10 11.60 10.22 11.49 10.38 L9.25 13.75"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10.75 6.25 L8.50 9.61 C8.39 9.77 8.51 10 8.71 10 L11.28 10 C11.48 10 11.60 10.22 11.49 10.38 L9.25 13.75" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 1.75 L10 1.75 C14.29 1.75 15 2.46 15 6.75 L15 12.75 C15 17.04 14.29 17.75 10 17.75 L10 17.75 C5.71 17.75 5 17.04 5 12.75 L5 6.75 C5 2.46 5.71 1.75 10 1.75 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8.25 1.65 L8.25 1.65 C11.68 1.65 12.25 2.21 12.25 5.65 L12.25 10.45 C12.25 13.88 11.68 14.45 8.25 14.45 L8.25 14.45 C4.81 14.45 4.25 13.88 4.25 10.45 L4.25 5.65 C4.25 2.21 4.81 1.65 8.25 1.65 Z"/><path d="M8.85 5.25 L7.05 7.93 C6.96 8.07 7.06 8.25 7.22 8.25 L9.27 8.25 C9.43 8.25 9.53 8.42 9.44 8.56 L7.65 11.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.85 5.25 L7.05 7.93 C6.96 8.07 7.06 8.25 7.22 8.25 L9.27 8.25 C9.43 8.25 9.53 8.42 9.44 8.56 L7.65 11.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.25 1.65 L8.25 1.65 C11.68 1.65 12.25 2.21 12.25 5.65 L12.25 10.45 C12.25 13.88 11.68 14.45 8.25 14.45 L8.25 14.45 C4.81 14.45 4.25 13.88 4.25 10.45 L4.25 5.65 C4.25 2.21 4.81 1.65 8.25 1.65 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Smartphone charging (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SmartphoneChargingIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
