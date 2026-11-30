import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M18 10.42 A7.98 7.98 0 1 1 10.02 2.44 A8.66 8.66 0 0 1 16.00 5.00 L17.39 6.39 M18 2.44 L18 4.94 C18 6.08 17.08 7 15.94 7 L13.44 7"/>';
const o16 = '<path d="M14.25 7.98 A6.38 6.38 0 1 1 7.86 1.60 A6.93 6.93 0 0 1 12.65 3.65 L13.76 4.76 M14.25 1.60 L14.25 3.60 C14.25 4.51 13.51 5.25 12.60 5.25 L10.60 5.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Refresh (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RefreshIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
