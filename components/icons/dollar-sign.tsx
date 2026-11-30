import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.5 L10 17.5 M14 5 L8.37 5 A2.62 2.62 0 0 0 8.37 10 L11.62 10 A2.62 2.62 0 0 1 11.62 15 L6 15"/>';
const o16 = '<path d="M7.75 1.75 L7.75 14.25 M10.95 3.75 L6.45 3.75 A2.1 2.1 0 0 0 6.45 7.75 L9.05 7.75 A2.1 2.1 0 0 1 9.05 12.25 L4.55 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Dollar sign (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DollarSignIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
