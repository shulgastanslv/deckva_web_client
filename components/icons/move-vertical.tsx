import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 3.02 L10 16.97 M6.88 14.68 L8.59 16.39 C9.37 17.17 10.62 17.17 11.40 16.39 L13.12 14.68 M6.88 5.32 L8.59 3.60 C9.37 2.82 10.62 2.82 11.40 3.60 L13.12 5.32"/>';
const o16 = '<path d="M8.25 2.41 L8.25 13.58 M5.75 11.74 L7.12 13.11 C7.74 13.73 8.75 13.73 9.37 13.11 L10.74 11.74 M5.75 4.25 L7.12 2.88 C7.74 2.26 8.75 2.26 9.37 2.88 L10.74 4.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Move vertical (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MoveVerticalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
