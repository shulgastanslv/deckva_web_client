import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M11.61 3 L14.84 3 C16.03 3 17 3.96 17 5.15 L17 8.38 M16.36 3.63 L11.88 8.11 M8.38 17 L5.15 17 C3.96 17 3 16.03 3 14.84 L3 11.61 M3.63 16.36 L8.11 11.88"/>';
const o16 = '<path d="M9.21 2.75 L11.63 2.75 C12.52 2.75 13.25 3.47 13.25 4.36 L13.25 6.78 M12.77 3.22 L9.41 6.58 M6.78 13.25 L4.36 13.25 C3.47 13.25 2.75 12.52 2.75 11.63 L2.75 9.21 M3.22 12.77 L6.58 9.41"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Maximize (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MaximizeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
