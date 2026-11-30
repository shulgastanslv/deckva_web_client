import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.12 14 L5.79 6.57 C5.86 6.37 6.13 6.37 6.20 6.57 L8.88 14 M4.08 12 L7.92 12 M12 6 L12 14 L14.64 14 A1.92 1.92 0 0 0 14.64 10 L12 10 M12 6 L14.16 6 A1.92 1.92 0 0 1 14.16 10"/>';
const o16 = '<path d="M2.64 11.25 L4.78 5.24 C4.84 5.07 5.05 5.07 5.11 5.24 L7.25 11.25 M3.41 9.25 L6.48 9.25 M9.75 4.75 L9.75 11.25 L11.86 11.25 A1.53 1.53 0 0 0 11.86 8.25 L9.75 8.25 M9.75 4.75 L11.47 4.75 A1.53 1.53 0 0 1 11.47 8.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Case upper (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CaseUpperIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
