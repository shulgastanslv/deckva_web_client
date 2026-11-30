import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 4.5 L3 16.5 M11 4.5 L11 16.5 M3 10.5 L11 10.5 M14 10 L17.25 10 L15.5 12.75 A1.8 1.8 0 1 1 14 15.75"/>';
const o16 = '<path d="M2.75 3.35 L2.75 13.05 M8.25 3.35 L8.25 13.05 M2.75 8.25 L8.25 8.25 M10.65 7.75 L13.25 7.75 L11.85 10.05 A1.44 1.44 0 1 1 10.65 12.45"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Heading 3 (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function Heading3Icon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
