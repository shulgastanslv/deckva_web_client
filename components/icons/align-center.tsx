import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.24 5 L16.76 5 M5.84 10 L14.16 10 M4.28 15 L15.72 15"/>';
const o16 = '<path d="M2.59 3.75 L13.40 3.75 M4.67 8.25 L11.32 8.25 M3.42 12.25 L12.57 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Align center (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AlignCenterIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
