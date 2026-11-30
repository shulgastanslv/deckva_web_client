import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.46 5 L5.49 5 C6.19 5 6.85 5.34 7.23 5.91 L12.76 14.09 C13.14 14.65 13.80 15 14.50 15 L17.54 15 M12.34 5 L17.54 5"/>';
const o16 = '<path d="M1.96 3.75 L4.39 3.75 C4.95 3.75 5.48 4.04 5.78 4.52 L10.21 11.47 C10.51 11.95 11.04 12.25 11.60 12.25 L14.03 12.25 M9.87 3.75 L14.03 3.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Option (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function OptionIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
