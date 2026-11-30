import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.98 5.92 L6.34 8.55 C5.54 9.35 5.54 10.64 6.34 11.44 L8.98 14.08 M15.1 5.92 L12.46 8.55 C11.66 9.35 11.66 10.64 12.46 11.44 L15.1 14.08"/>';
const o16 = '<path d="M7.18 4.73 L5.07 6.84 C4.43 7.48 4.43 8.51 5.07 9.15 L7.18 11.26 M12.08 4.73 L9.97 6.84 C9.33 7.48 9.33 8.51 9.97 9.15 L12.08 11.26"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevrons left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronsLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
