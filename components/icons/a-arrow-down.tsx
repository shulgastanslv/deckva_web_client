import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 15.45 L3 9.24 A2.99 3.22 0 0 1 9 9.24 L9 15.45 M3 12 L9 12 M14 5.79 L14 14.84 M11.72 13.15 L12.97 14.41 C13.54 14.98 14.46 14.98 15.03 14.41 L16.3 13.15"/>';
const o16 = '<path d="M2.75 12.01 L2.75 7.04 A2.39 2.57 0 0 1 7.25 7.04 L7.25 12.01 M2.75 9.25 L7.25 9.25 M11.25 4.28 L11.25 11.52 M9.43 10.17 L10.43 11.18 C10.88 11.63 11.62 11.63 12.07 11.18 L13.09 10.17"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** A arrow down (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AArrowDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
