import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.2 L10 17.8 M6.1 7.14 L4.52 8.71 C3.81 9.42 3.81 10.57 4.52 11.28 L6.1 12.86 M13.9 7.14 L15.47 8.71 C16.18 9.42 16.18 10.57 15.47 11.28 L13.9 12.86"/>';
const o16 = '<path d="M8.25 1.76 L8.25 14.24 M5.13 5.71 L3.87 6.97 C3.30 7.53 3.30 8.46 3.87 9.03 L5.13 10.28 M11.37 5.71 L12.62 6.97 C13.19 7.53 13.19 8.46 12.62 9.03 L11.37 10.28"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Separator vertical (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SeparatorVerticalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
