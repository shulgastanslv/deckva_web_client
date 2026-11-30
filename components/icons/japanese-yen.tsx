import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.38 2.29 L8.49 7.43 C9.26 8.39 10.73 8.39 11.50 7.43 L15.61 2.29 M10 8.15 L10 17.64 M4.94 11 L15.05 11 M4.94 14 L15.05 14"/>';
const o16 = '<path d="M3.75 1.78 L7.04 5.89 C7.66 6.66 8.83 6.66 9.45 5.89 L12.74 1.78 M8.25 6.47 L8.25 14.66 M4.20 8.75 L12.29 8.75 M4.20 11.75 L12.29 11.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Japanese yen (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function JapaneseYenIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
