import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.84 3.24 C3.5 6.36 3.5 13.64 5.84 16.76 M14.16 3.24 C16.5 6.36 16.5 13.64 14.16 16.76 M7.66 7.66 L12.34 12.34 M12.34 7.66 L7.66 12.34"/>';
const o16 = '<path d="M4.67 2.59 C2.8 5.08 2.8 10.91 4.67 13.40 M11.32 2.59 C13.2 5.08 13.2 10.91 11.32 13.40 M6.12 6.12 L9.87 9.87 M9.87 6.12 L6.12 9.87"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Variable (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function VariableIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
