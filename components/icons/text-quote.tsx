import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.48 5 L17.04 5 M3 9.52 L3 15.52 M7.16 10 L17.04 10 M7.16 15 L13.92 15"/>';
const o16 = '<path d="M2.33 3.75 L13.98 3.75 M2.75 7.82 L2.75 12.66 M6.07 8.25 L13.98 8.25 M6.07 12.25 L11.48 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Text quote (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TextQuoteIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
