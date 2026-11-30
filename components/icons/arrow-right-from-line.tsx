import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.12 10 L16.43 10 M12.88 5.58 L15.82 8.52 C16.64 9.34 16.64 10.65 15.82 11.47 L12.88 14.42 M3 4.28 L3 15.72"/>';
const o16 = '<path d="M4.74 8.25 L13.00 8.25 M10.15 4.71 L12.51 7.07 C13.16 7.72 13.16 8.77 12.51 9.42 L10.15 11.78 M2.25 3.67 L2.25 12.82"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow right from line (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowRightFromLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
