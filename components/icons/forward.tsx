import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M11.84 4.32 L15.41 7.89 C16.02 8.50 16.02 9.49 15.41 10.10 L11.84 13.68 M15.87 9 L7.68 9 A4.68 4.68 0 0 0 3 13.68 L3 15.76"/>';
const o16 = '<path d="M9.82 3.50 L12.68 6.36 C13.17 6.85 13.17 7.64 12.68 8.13 L9.82 10.99 M13.04 7.25 L6.49 7.25 A3.74 3.74 0 0 0 2.75 10.99 L2.75 12.65"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Forward (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ForwardIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
