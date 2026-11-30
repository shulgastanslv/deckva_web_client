import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10.25 10 C12 7.75 13.25 6.75 14.75 6.75 A3.25 3.25 0 0 1 14.75 13.25 C13.25 13.25 12 12.25 10.25 10 C8.5 7.75 7.25 6.75 5.75 6.75 A3.25 3.25 0 0 0 5.75 13.25 C7.25 13.25 8.5 12.25 10.25 10 Z"/>';
const o16 = '<path d="M8.2 8 C9.6 6.2 10.6 5.4 11.8 5.4 A2.6 2.6 0 0 1 11.8 10.6 C10.6 10.6 9.6 9.8 8.2 8 C6.8 6.2 5.8 5.4 4.6 5.4 A2.6 2.6 0 0 0 4.6 10.6 C5.8 10.6 6.8 9.8 8.2 8 Z"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Infinity (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function InfinityIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
