import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M11.02 5.92 L13.65 8.55 C14.45 9.35 14.45 10.64 13.65 11.44 L11.02 14.08 M4.9 5.92 L7.53 8.55 C8.33 9.35 8.33 10.64 7.53 11.44 L4.9 14.08"/>';
const o16 = '<path d="M8.81 4.73 L10.92 6.84 C11.56 7.48 11.56 8.51 10.92 9.15 L8.81 11.26 M3.92 4.73 L6.03 6.84 C6.66 7.48 6.66 8.51 6.03 9.15 L3.92 11.26"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevrons right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronsRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
