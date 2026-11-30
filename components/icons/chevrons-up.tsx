import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.92 8.98 L8.91 5.98 C9.51 5.38 10.48 5.38 11.08 5.98 L14.08 8.98 M5.92 15.1 L8.91 12.10 C9.51 11.50 10.48 11.50 11.08 12.10 L14.08 15.1"/>';
const o16 = '<path d="M4.73 7.18 L7.13 4.78 C7.61 4.30 8.38 4.30 8.86 4.78 L11.26 7.18 M4.73 12.08 L7.13 9.68 C7.61 9.20 8.38 9.20 8.86 9.68 L11.26 12.08"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevrons up (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronsUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
