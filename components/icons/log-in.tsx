import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M12.58 3 L14.58 3 A3.42 3.42 0 0 1 18 6.23 L18 13.76 A3.42 3.42 0 0 1 14.58 17 L12.58 17"/><path d="M2.61 10 L11.07 10 M8.02 6.23 L10.40 8.47 C11.29 9.31 11.29 10.68 10.40 11.52 L8.02 13.76"/>';
const o16 = '<path d="M9.91 2.25 L11.51 2.25 A2.73 2.73 0 0 1 14.25 5.01 L14.25 11.21 A2.73 2.73 0 0 1 11.51 13.75 L9.91 13.75"/><path d="M1.93 8.25 L8.70 8.25 M6.27 5.01 L8.17 6.94 C8.88 7.66 8.88 8.78 8.17 9.44 L6.27 11.21"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Log in (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LogInIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
