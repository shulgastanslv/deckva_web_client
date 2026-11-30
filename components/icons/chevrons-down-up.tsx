import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.28 3.9 L8.5 6.11 C9.32 6.94 10.67 6.94 11.5 6.11 L13.71 3.9 M6.28 16.1 L8.5 13.88 C9.32 13.05 10.67 13.05 11.5 13.88 L13.71 16.1"/>';
const o16 = '<path d="M5.03 3.12 L6.8 4.89 C7.46 5.55 8.53 5.55 9.2 4.89 L10.97 3.12 M5.03 12.88 L6.8 11.10 C7.46 10.44 8.53 10.44 9.2 11.10 L10.97 12.88"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevrons down up (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronsDownUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
