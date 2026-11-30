import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.24 5 L16.76 5 M8.44 10 L16.76 10 M5.32 15 L16.76 15"/>';
const o16 = '<path d="M2.59 3.75 L13.40 3.75 M6.75 8.25 L13.40 8.25 M4.25 12.25 L13.40 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Align right (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AlignRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
