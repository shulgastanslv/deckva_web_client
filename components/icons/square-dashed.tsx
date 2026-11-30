import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 4.85 A2.85 2.85 0 0 1 4.85 2 M15.14 2 A2.85 2.85 0 0 1 18 4.85 M18 15.14 A2.85 2.85 0 0 1 15.14 18 M4.85 18 A2.85 2.85 0 0 1 2 15.14 M9.14 2 L10.85 2 M9.14 18 L10.85 18 M2 9.14 L2 10.85 M18 9.14 L18 10.85"/>';
const o16 = '<path d="M1.75 3.98 A2.28 2.28 0 0 1 3.98 1.75 M12.01 1.75 A2.28 2.28 0 0 1 14.25 3.98 M14.25 12.01 A2.28 2.28 0 0 1 12.01 14.25 M3.98 14.25 A2.28 2.28 0 0 1 1.75 12.01 M7.33 1.75 L8.67 1.75 M7.33 14.25 L8.67 14.25 M1.75 7.33 L1.75 8.67 M14.25 7.33 L14.25 8.67"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Square dashed (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareDashedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
