import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.2 5 L12.34 5 M5.06 10 L12.34 10 M2.2 15 L12.34 15"/><circle cx="17.02" cy="5" r="1.19" fill="currentColor" stroke="none"/><circle cx="17.02" cy="10" r="1.19" fill="currentColor" stroke="none"/><circle cx="17.02" cy="15" r="1.19" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.76 3.75 L9.87 3.75 M4.04 8.25 L9.87 8.25 M1.76 12.25 L9.87 12.25"/><circle cx="13.61" cy="3.75" r="1" fill="currentColor" stroke="none"/><circle cx="13.61" cy="8.25" r="1" fill="currentColor" stroke="none"/><circle cx="13.61" cy="12.25" r="1" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Table of contents (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TableOfContentsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
