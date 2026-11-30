import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.76 10 L15.37 10 M10.52 4.28 L14.76 8.52 C15.58 9.34 15.58 10.65 14.76 11.47 L10.52 15.72"/>';
const o16 = '<path d="M3.00 8.25 L12.30 8.25 M8.41 3.67 L11.81 7.07 C12.46 7.72 12.46 8.77 11.81 9.42 L8.41 12.82"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
