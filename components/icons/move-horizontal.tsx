import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.02 10 L16.97 10 M14.68 6.88 L16.39 8.59 C17.17 9.37 17.17 10.62 16.39 11.40 L14.68 13.12 M5.32 6.88 L3.60 8.59 C2.82 9.37 2.82 10.62 3.60 11.40 L5.32 13.12"/>';
const o16 = '<path d="M2.41 8.25 L13.58 8.25 M11.74 5.75 L13.11 7.12 C13.73 7.74 13.73 8.75 13.11 9.37 L11.74 10.74 M4.25 5.75 L2.88 7.12 C2.26 7.74 2.26 8.75 2.88 9.37 L4.25 10.74"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Move horizontal (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MoveHorizontalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
