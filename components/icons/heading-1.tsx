import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 3.88 L3 16.12 M11 3.88 L11 16.12 M3 10 L11 10 M14.25 11.53 L15.76 10.40 C16.27 10.02 17 10.40 17 11.05 L17 16.12"/>';
const o16 = '<path d="M2.25 3.35 L2.25 13.14 M8.75 3.35 L8.75 13.14 M2.25 8.25 L8.75 8.25 M11.45 9.47 L12.71 8.57 C13.14 8.27 13.75 8.57 13.75 9.09 L13.75 13.14"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Heading 1 (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function Heading1Icon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
