import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M16.24 10 L4.62 10 M9.48 4.28 L5.23 8.52 C4.41 9.34 4.41 10.65 5.23 11.47 L9.48 15.72"/>';
const o16 = '<path d="M12.99 8.25 L3.69 8.25 M7.58 3.67 L4.18 7.07 C3.53 7.72 3.53 8.77 4.18 9.42 L7.58 12.82"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
