import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.24 4 L16.76 4 M3.24 8 L16.76 8 M3.24 12 L16.76 12 M3.24 16 L11.04 16"/>';
const o16 = '<path d="M2.59 3.25 L13.40 3.25 M2.59 6.25 L13.40 6.25 M2.59 9.75 L13.40 9.75 M2.59 12.75 L8.83 12.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Align justify (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AlignJustifyIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
