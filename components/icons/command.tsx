import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M13 5.33 L13 14.66 A2.66 2.66 0 1 0 15.66 12 L4.33 12 A2.66 2.66 0 1 0 7 14.66 L7 5.33 A2.66 2.66 0 1 0 4.33 8 L15.66 8 A2.66 2.66 0 1 0 13 5.33 Z"/>';
const o16 = '<path d="M10.25 4.11 L10.25 11.88 A2.13 2.13 0 1 0 12.38 9.75 L3.61 9.75 A2.13 2.13 0 1 0 5.75 11.88 L5.75 4.11 A2.13 2.13 0 1 0 3.61 6.25 L12.38 6.25 A2.13 2.13 0 1 0 10.25 4.11 Z"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Command (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CommandIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
