import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 4.8 L5 15.2 M14.88 5.06 L11.41 8.52 C10.59 9.34 10.59 10.65 11.41 11.47 L14.88 14.94"/>';
const o16 = '<path d="M4.25 3.84 L4.25 12.16 M12.15 4.04 L9.37 6.82 C8.72 7.47 8.72 8.52 9.37 9.17 L12.15 11.95"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevron first (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronFirstIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
