import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.66 5.32 L10.86 8.52 C11.68 9.34 11.68 10.65 10.86 11.47 L7.66 14.68"/>';
const o16 = '<path d="M6.12 4.25 L8.69 6.82 C9.34 7.47 9.34 8.52 8.69 9.17 L6.12 11.74"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevron right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
