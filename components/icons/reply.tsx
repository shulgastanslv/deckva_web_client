import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.16 4.32 L4.58 7.89 C3.97 8.50 3.97 9.49 4.58 10.10 L8.16 13.68 M4.12 9 L12.32 9 A4.68 4.68 0 0 1 17 13.68 L17 15.76"/>';
const o16 = '<path d="M6.17 3.50 L3.31 6.36 C2.82 6.85 2.82 7.64 3.31 8.13 L6.17 10.99 M2.95 7.25 L9.50 7.25 A3.74 3.74 0 0 1 13.25 10.99 L13.25 12.65"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Reply (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ReplyIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
