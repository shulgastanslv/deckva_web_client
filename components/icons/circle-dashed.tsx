import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M11.92 2 A8.22 8.22 0 0 1 14.29 2.98 M17.01 5.70 A8.22 8.22 0 0 1 18 8.08 M18 11.92 A8.22 8.22 0 0 1 17.01 14.29 M14.29 17.01 A8.22 8.22 0 0 1 11.92 18 M8.08 18 A8.22 8.22 0 0 1 5.70 17.01 M2.98 14.29 A8.22 8.22 0 0 1 2 11.92 M2 8.08 A8.22 8.22 0 0 1 2.98 5.70 M5.70 2.98 A8.22 8.22 0 0 1 8.08 2"/>';
const o16 = '<path d="M9.53 1.6 A6.58 6.58 0 0 1 11.43 2.38 M13.61 4.56 A6.58 6.58 0 0 1 14.4 6.46 M14.4 9.53 A6.58 6.58 0 0 1 13.61 11.43 M11.43 13.61 A6.58 6.58 0 0 1 9.53 14.4 M6.46 14.4 A6.58 6.58 0 0 1 4.56 13.61 M2.38 11.43 A6.58 6.58 0 0 1 1.6 9.53 M1.6 6.46 A6.58 6.58 0 0 1 2.38 4.56 M4.56 2.38 A6.58 6.58 0 0 1 6.46 1.6"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Circle dashed (Status). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CircleDashedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
