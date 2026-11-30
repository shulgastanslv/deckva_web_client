import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.2 14.75 L4.75 7.55 C5.03 6.78 6.12 6.78 6.39 7.55 L8.95 14.75 M3.25 12 L7.9 12 M17 9.45 L17 14.75"/><circle cx="14.35" cy="12.1" r="2.65"/>';
const o16 = '<path d="M1.91 11.95 L3.95 6.19 C4.17 5.57 5.04 5.57 5.26 6.19 L7.31 11.95 M2.75 9.75 L6.47 9.75 M13.75 7.71 L13.75 11.95"/><circle cx="11.63" cy="9.83" r="2.12"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Case sensitive (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CaseSensitiveIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
