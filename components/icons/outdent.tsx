import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.48 5 L17.28 5 M9.48 10 L17.28 10 M9.48 15 L17.28 15 M5.84 7 L4.12 8.65 C3.34 9.39 3.34 10.60 4.12 11.35 L5.84 13"/>';
const o16 = '<path d="M7.58 3.75 L13.82 3.75 M7.58 8.25 L13.82 8.25 M7.58 12.25 L13.82 12.25 M4.67 5.55 L3.29 7.03 C2.67 7.70 2.67 8.73 3.29 9.33 L4.67 10.65"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Outdent (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function OutdentIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
