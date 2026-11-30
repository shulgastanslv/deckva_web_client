import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="4.17" r="2.03"/><path d="M10 6.20 L10 17.85 M6.95 9 L13.04 9 M4.66 11 L2.63 11 A7.36 7.36 0 0 0 17.36 11 L15.33 11"/>';
const o16 = '<circle cx="8.25" cy="3.39" r="1.62"/><path d="M8.25 5.01 L8.25 14.23 M5.81 7.25 L10.68 7.25 M3.98 8.75 L2.35 8.75 A5.89 5.89 0 0 0 14.14 8.75 L12.51 8.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Anchor (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AnchorIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
