import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M12.34 5.32 L9.13 8.52 C8.31 9.34 8.31 10.65 9.13 11.47 L12.34 14.68"/>';
const o16 = '<path d="M9.87 4.25 L7.30 6.82 C6.65 7.47 6.65 8.52 7.30 9.17 L9.87 11.74"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevron left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
