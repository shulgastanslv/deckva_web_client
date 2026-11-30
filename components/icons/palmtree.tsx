import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10.52 18 C11.3 14.36 11.3 11.24 10.26 8.12 M10.26 8.12 C8.18 5.52 5.06 5 2.46 6.56 M10.26 8.12 C12.34 5.26 15.46 5 17.54 6.82 M10.26 8.12 C7.66 8.64 5.58 10.72 5.06 13.32 M10.26 8.12 C12.86 8.38 14.94 10.2 15.46 12.8 M6.62 18 L14.42 18"/>';
const o16 = '<path d="M8.41 14.25 C9.04 11.33 9.04 8.84 8.20 6.34 M8.20 6.34 C6.54 4.26 4.04 3.85 1.96 5.09 M8.20 6.34 C9.87 4.05 12.36 3.85 14.03 5.30 M8.20 6.34 C6.12 6.76 4.46 8.42 4.04 10.50 M8.20 6.34 C10.28 6.55 11.95 8.01 12.36 10.09 M5.29 14.25 L11.53 14.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Palmtree (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PalmtreeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
