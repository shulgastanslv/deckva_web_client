import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.32 13.13 L8.97 5.24 C9.37 4.36 10.62 4.36 11.02 5.24 L14.68 13.13 M6.88 10 L13.12 10 M3.24 17 L16.76 17"/>';
const o16 = '<path d="M4.25 10.44 L7.18 3.94 C7.5 3.24 8.5 3.24 8.81 3.94 L11.74 10.44 M5.50 7.75 L10.49 7.75 M2.59 13.75 L13.40 13.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Baseline (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BaselineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
