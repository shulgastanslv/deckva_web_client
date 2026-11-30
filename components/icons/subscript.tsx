import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.11 4.78 L9.74 13.45 M9.74 4.78 L3.11 13.45 M13.31 12.17 A1.68 1.68 0 0 1 16.68 12.17 C16.68 13.80 13.31 14.26 13.31 16 L16.88 16"/>';
const o16 = '<path d="M2.49 3.77 L7.79 10.71 M7.79 3.77 L2.49 10.71 M10.65 9.69 A1.34 1.34 0 0 1 13.34 9.69 C13.34 10.99 10.65 11.36 10.65 12.75 L13.50 12.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Subscript (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SubscriptIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
