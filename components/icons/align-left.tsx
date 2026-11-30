import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.24 5 L16.76 5 M3.24 10 L11.56 10 M3.24 15 L14.68 15"/>';
const o16 = '<path d="M2.59 3.75 L13.40 3.75 M2.59 8.25 L9.24 8.25 M2.59 12.25 L11.74 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Align left (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AlignLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
