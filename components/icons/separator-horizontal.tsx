import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.2 10 L17.8 10 M7.14 6.1 L8.71 4.52 C9.42 3.81 10.57 3.81 11.28 4.52 L12.86 6.1 M7.14 13.9 L8.71 15.47 C9.42 16.18 10.57 16.18 11.28 15.47 L12.86 13.9"/>';
const o16 = '<path d="M1.76 8.25 L14.24 8.25 M5.71 5.13 L6.97 3.87 C7.53 3.30 8.46 3.30 9.03 3.87 L10.28 5.13 M5.71 11.37 L6.97 12.62 C7.53 13.19 8.46 13.19 9.03 12.62 L10.28 11.37"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Separator horizontal (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SeparatorHorizontalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
