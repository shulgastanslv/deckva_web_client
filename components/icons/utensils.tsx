import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 2.16 L5 6.58 A2.08 2.08 0 0 0 9 6.58 L9 2.16 M7 2.16 L7 17.24 M15 17.24 L15 2.16 C12.6 3.2 12 6.32 12 9.44 C12 10.32 12.72 11 13.8 11 L15 11"/>';
const o16 = '<path d="M4.25 2.17 L4.25 5.71 A1.66 1.66 0 0 0 7.75 5.71 L7.75 2.17 M5.75 2.17 L5.75 14.24 M11.75 14.24 L11.75 2.17 C10.15 3.01 9.75 5.50 9.75 8.00 C9.75 8.70 10.23 9.25 10.95 9.25 L11.75 9.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Utensils (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UtensilsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
