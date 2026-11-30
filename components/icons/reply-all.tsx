import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.08 4.84 L3.39 7.52 C2.57 8.34 2.57 9.65 3.39 10.47 L6.08 13.16 M10.24 4.84 L7.55 7.52 C6.73 8.34 6.73 9.65 7.55 10.47 L10.24 13.16 M6.94 9 L12.84 9 A4.16 4.16 0 0 1 17 13.16 L17 16.02"/>';
const o16 = '<path d="M5.01 3.42 L2.86 5.57 C2.21 6.22 2.21 7.27 2.86 7.92 L5.01 10.07 M8.34 3.42 L6.19 5.57 C5.54 6.22 5.54 7.27 6.19 7.92 L8.34 10.07 M5.70 6.75 L10.42 6.75 A3.32 3.32 0 0 1 13.75 10.07 L13.75 12.36"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Reply all (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ReplyAllIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
