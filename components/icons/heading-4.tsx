import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 4 L3 16.25 M11 4 L11 16.25 M3 10 L11 10 M17 16.25 L17 10.18 C17 9.86 16.62 9.73 16.43 9.97 L14.04 13.25 C13.82 13.55 14.02 14 14.38 14 L18 14"/>';
const o16 = '<path d="M2.75 3.45 L2.75 13.05 M8.25 3.45 L8.25 13.05 M2.75 8.25 L8.25 8.25 M13.25 13.05 L13.25 8.38 C13.25 8.14 12.93 8.04 12.77 8.23 L10.78 10.68 C10.60 10.91 10.77 11.25 11.07 11.25 L14.05 11.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Heading 4 (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function Heading4Icon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
