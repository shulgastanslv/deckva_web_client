import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 7.86 C4.66 12.4 7.33 13.73 10 13.73 C12.66 13.73 15.33 12.4 18 7.86 M4.4 11.17 L2.53 13.46 M8.13 13.46 L7.33 16.93 M11.86 13.46 L12.66 16.93 M15.6 11.17 L17.46 13.46"/>';
const o16 = '<path d="M1.6 6.29 C3.73 9.92 5.86 10.98 8 10.98 C10.13 10.98 12.26 9.92 14.4 6.29 M3.52 8.93 L2.02 10.77 M6.50 10.77 L5.86 13.54 M9.49 10.77 L10.13 13.54 M12.48 8.93 L13.97 10.77"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Eye closed (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function EyeClosedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
