import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.88 5.84 L4.19 8.52 C3.37 9.34 3.37 10.65 4.19 11.47 L6.88 14.16 M13.12 5.84 L15.80 8.52 C16.62 9.34 16.62 10.65 15.80 11.47 L13.12 14.16"/>';
const o16 = '<path d="M5.50 4.67 L3.35 6.82 C2.70 7.47 2.70 8.52 3.35 9.17 L5.50 11.32 M10.49 4.67 L12.64 6.82 C13.29 7.47 13.29 8.52 12.64 9.17 L10.49 11.32"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Code (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CodeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
