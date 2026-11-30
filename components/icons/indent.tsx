import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.48 5 L17.28 5 M9.48 10 L17.28 10 M9.48 15 L17.28 15 M2.72 7 L4.43 8.65 C5.21 9.39 5.21 10.60 4.43 11.35 L2.72 13"/>';
const o16 = '<path d="M7.58 3.75 L13.82 3.75 M7.58 8.25 L13.82 8.25 M7.58 12.25 L13.82 12.25 M2.17 5.55 L3.54 7.03 C4.16 7.70 4.16 8.73 3.54 9.33 L2.17 10.65"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Indent (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function IndentIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
