import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 3.22 L6 8.94 A4.16 4.16 0 0 0 14 8.94 L14 3.22 M4.44 17 L15.56 17"/>';
const o16 = '<path d="M4.75 2.72 L4.75 7.30 A3.32 3.32 0 0 0 11.25 7.30 L11.25 2.72 M3.50 13.75 L12.49 13.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Underline (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UnderlineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
