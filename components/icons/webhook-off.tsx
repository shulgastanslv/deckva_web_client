import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M2.32 2.32 L17.67 17.67" stroke="#000" stroke-width="4.55" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.01 14.19 L7.05 4.91 A3.01 3.01 0 0 1 12.98 5.16 M10 5.56 L17.01 11.96 A3.01 3.01 0 0 1 13.83 16.98 M14.98 14.19 L5.92 17.06 A3.01 3.01 0 0 1 3.17 11.80"/></g><path d="M2.32 2.32 L17.67 17.67"/>';
const o16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M1.86 1.86 L14.13 14.13" stroke="#000" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.01 11.35 L5.64 3.93 A2.41 2.41 0 0 1 10.39 4.12 M8 4.44 L13.61 9.57 A2.41 2.41 0 0 1 11.06 13.58 M11.98 11.35 L4.74 13.65 A2.41 2.41 0 0 1 2.54 9.44"/></g><path d="M1.86 1.86 L14.13 14.13"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Webhook off (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WebhookOffIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
