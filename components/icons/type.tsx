import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4 6.08 L4 4.93 C4 4.41 4.44 4 4.98 4 L15.01 4 C15.56 4 16 4.41 16 4.93 L16 6.08 M10 4 L10 17 M7.54 17 L12.45 17"/>';
const o16 = '<path d="M3.25 4.43 L3.25 3.50 C3.25 3.08 3.61 2.75 4.06 2.75 L12.01 2.75 C12.42 2.75 12.75 3.08 12.75 3.50 L12.75 4.43 M8.25 2.75 L8.25 13.25 M6.20 13.25 L10.09 13.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Type (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TypeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
