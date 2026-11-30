import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.32 12.34 L8.52 9.13 C9.34 8.31 10.65 8.31 11.47 9.13 L14.68 12.34"/>';
const o16 = '<path d="M4.25 9.87 L6.82 7.30 C7.47 6.65 8.52 6.65 9.17 7.30 L11.74 9.87"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevron up (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
