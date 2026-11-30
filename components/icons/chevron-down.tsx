import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.32 7.66 L8.52 10.86 C9.34 11.68 10.65 11.68 11.47 10.86 L14.68 7.66"/>';
const o16 = '<path d="M4.25 6.12 L6.82 8.69 C7.47 9.34 8.52 9.34 9.17 8.69 L11.74 6.12"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevron down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
