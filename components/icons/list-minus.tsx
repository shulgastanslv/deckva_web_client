import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.72 5 L17.28 5 M2.72 10 L10.52 10 M2.72 15 L10.52 15 M12.6 13 L17.8 13"/>';
const o16 = '<path d="M2.17 3.75 L13.82 3.75 M2.17 8.25 L8.41 8.25 M2.17 12.25 L8.41 12.25 M10.08 10.25 L14.24 10.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List minus (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListMinusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
