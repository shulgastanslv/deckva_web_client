import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.41 3 L5.42 3 A3.42 3.42 0 0 0 2 6.23 L2 13.76 A3.42 3.42 0 0 0 5.42 17 L7.41 17"/><path d="M7.98 10 L16.44 10 M13.4 6.23 L15.77 8.47 C16.66 9.31 16.66 10.68 15.77 11.52 L13.4 13.76"/>';
const o16 = '<path d="M6.08 2.25 L4.48 2.25 A2.73 2.73 0 0 0 1.75 5.01 L1.75 11.21 A2.73 2.73 0 0 0 4.48 13.75 L6.08 13.75"/><path d="M6.53 8.25 L13.30 8.25 M10.87 5.01 L12.77 6.94 C13.48 7.66 13.48 8.78 12.77 9.44 L10.87 11.21"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Log out (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LogOutIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
