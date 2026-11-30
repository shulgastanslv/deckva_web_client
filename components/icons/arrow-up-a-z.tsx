import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 17 L5 3.97 M2.4 6.48 L4.45 4.21 C4.74 3.89 5.25 3.89 5.54 4.21 L7.6 6.48 M12.02 8.5 L13.96 4.45 C14.12 4.12 14.59 4.12 14.75 4.45 L16.7 8.5 M12.8 7 L15.92 7 M12.02 12 L15.76 12 C16.11 12 16.29 12.42 16.05 12.68 L12.66 16.31 C12.42 16.57 12.60 17 12.95 17 L16.7 17"/>';
const o16 = '<path d="M4.25 13.25 L4.25 2.83 M2.17 4.83 L3.81 3.02 C4.04 2.76 4.45 2.76 4.68 3.02 L6.33 4.83 M9.86 6.45 L11.42 3.21 C11.54 2.94 11.92 2.94 12.05 3.21 L13.61 6.45 M10.49 5.25 L12.98 5.25 M9.86 9.25 L12.86 9.25 C13.14 9.25 13.28 9.59 13.09 9.80 L10.38 12.69 C10.18 12.90 10.33 13.25 10.61 13.25 L13.61 13.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow up a z (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowUpAZIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
