import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M12.34 4 L7.66 17 M8.7 4 L15.46 4 M4.54 17 L11.3 17"/>';
const o16 = '<path d="M9.87 2.75 L6.12 13.25 M6.96 2.75 L12.36 2.75 M3.63 13.25 L9.04 13.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Italic (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ItalicIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
