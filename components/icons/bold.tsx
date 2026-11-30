import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 4 L6 17 M6 4 L10.94 4 A3.25 3.25 0 0 1 10.94 10 L6 10 M6 10 L11.98 10 A3.25 3.25 0 0 1 11.98 17 L6 17"/>';
const o16 = '<path d="M4.25 2.75 L4.25 13.25 M4.25 2.75 L8.20 2.75 A2.60 2.60 0 0 1 8.20 8.25 L4.25 8.25 M4.25 8.25 L9.03 8.25 A2.60 2.60 0 0 1 9.03 13.25 L4.25 13.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Bold (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BoldIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
