import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.34 2.57 C3.63 6.02 3.63 13.97 7.34 17.42 M12.65 2.57 C16.36 6.02 16.36 13.97 12.65 17.42"/>';
const o16 = '<path d="M5.87 2.06 C2.90 4.81 2.90 11.18 5.87 13.94 M10.12 2.06 C13.09 4.81 13.09 11.18 10.12 13.94"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Parentheses (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ParenthesesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
