import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.74 17 L9.01 17 A3.99 3.99 0 0 0 13 13.01 L13 3.69 M8.44 7.31 L11.38 4.36 C12.27 3.47 13.72 3.47 14.61 4.36 L17.56 7.31"/>';
const o16 = '<path d="M2.04 13.75 L7.05 13.75 A3.19 3.19 0 0 0 10.25 10.55 L10.25 3.10 M6.60 5.99 L8.96 3.64 C9.67 2.92 10.82 2.92 11.54 3.64 L13.89 5.99"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Corner right up (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CornerRightUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
