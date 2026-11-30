import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.74 3 L9.01 3 A3.99 3.99 0 0 1 13 6.99 L13 16.30 M8.44 12.69 L11.38 15.63 C12.27 16.52 13.72 16.52 14.61 15.63 L17.56 12.69"/>';
const o16 = '<path d="M2.04 2.25 L7.05 2.25 A3.19 3.19 0 0 1 10.25 5.44 L10.25 12.89 M6.60 10.00 L8.96 12.36 C9.67 13.07 10.82 13.07 11.54 12.36 L13.89 10.00"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Corner right down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CornerRightDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
