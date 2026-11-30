import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M16.2 9 L13.08 9 C11.93 9 11 8.06 11 6.92 L11 3.8 M11.60 8.39 L16.72 3.28 M3.8 11 L6.92 11 C8.06 11 9 11.93 9 13.08 L9 16.2 M8.39 11.60 L3.28 16.72"/>';
const o16 = '<path d="M12.91 7.25 L10.41 7.25 C9.49 7.25 8.75 6.50 8.75 5.58 L8.75 3.09 M9.23 6.76 L13.32 2.67 M3.09 8.75 L5.58 8.75 C6.50 8.75 7.25 9.49 7.25 10.41 L7.25 12.91 M6.76 9.23 L2.67 13.32"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Minimize (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MinimizeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
