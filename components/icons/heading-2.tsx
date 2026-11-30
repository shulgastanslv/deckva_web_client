import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 3.88 L3 16 M11 3.88 L11 16 M3 10 L11 10 M13.80 11.5 A2.04 2.04 0 0 1 17.88 11.5 C17.88 13.5 13.80 13.75 13.80 16 L17.88 16"/>';
const o16 = '<path d="M2.25 3.35 L2.25 12.75 M8.75 3.35 L8.75 12.75 M2.25 8.25 L8.75 8.25 M10.99 9.37 A1.63 1.63 0 0 1 14.25 9.37 C14.25 10.87 10.99 11.06 10.99 12.75 L14.25 12.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Heading 2 (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function Heading2Icon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
