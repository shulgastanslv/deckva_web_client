import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 3.32 L10 11.88 M6 6.32 L8.38 3.98 C9.27 3.10 10.72 3.10 11.61 3.98 L14 6.32"/><path d="M6.85 8 L5.42 8 C4.20 8 4 8.19 4 9.38 L4 13 C4 17.29 4.73 18 9.14 18 L10.85 18 C15.27 18 16 17.29 16 13 L16 9.38 C16 8.19 15.79 8 14.57 8 L13.14 8"/>';
const o16 = '<path d="M8.25 2.51 L8.25 9.36 M5.25 4.90 L7.03 3.03 C7.70 2.33 8.79 2.33 9.46 3.03 L11.25 4.90"/><path d="M5.89 6.25 L4.82 6.25 C3.90 6.25 3.75 6.40 3.75 7.36 L3.75 10.25 C3.75 13.68 4.29 14.25 7.60 14.25 L8.89 14.25 C12.20 14.25 12.75 13.68 12.75 10.25 L12.75 7.36 C12.75 6.40 12.59 6.25 11.67 6.25 L10.60 6.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Share (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ShareIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
