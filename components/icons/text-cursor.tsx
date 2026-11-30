import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.28 2.84 C8.40 2.84 10 3.63 10 5.49 L10 15.03 C10 16.89 8.40 17.69 6.28 17.69 M13.71 2.84 C11.59 2.84 10 3.63 10 5.49 L10 15.03 C10 16.89 11.59 17.69 13.71 17.69"/>';
const o16 = '<path d="M5.28 2.27 C6.97 2.27 8.25 2.90 8.25 4.39 L8.25 12.03 C8.25 13.51 6.97 14.15 5.28 14.15 M11.22 2.27 C9.52 2.27 8.25 2.90 8.25 4.39 L8.25 12.03 C8.25 13.51 9.52 14.15 11.22 14.15"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Text cursor (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TextCursorIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
