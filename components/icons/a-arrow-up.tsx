import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 15.82 L3 8.94 A3.31 3.57 0 0 1 9 8.94 L9 15.82 M3 12 L9 12 M15 15.82 L15 5.78 M12.27 7.66 L13.77 6.26 C14.45 5.62 15.51 5.62 16.14 6.26 L17.55 7.66"/>';
const o16 = '<path d="M2.25 12.31 L2.25 6.80 A2.65 2.85 0 0 1 7.25 6.80 L7.25 12.31 M2.25 9.25 L7.25 9.25 M11.75 12.31 L11.75 4.28 M9.70 5.78 L10.83 4.66 C11.33 4.15 12.16 4.15 12.66 4.66 L13.79 5.78"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** A arrow up (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AArrowUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
