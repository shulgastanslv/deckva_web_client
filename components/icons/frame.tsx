import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.36 6 L17.64 6 M2.36 14 L17.64 14 M6 2.36 L6 17.64 M14 2.36 L14 17.64"/>';
const o16 = '<path d="M1.83 4.75 L14.16 4.75 M1.83 11.25 L14.16 11.25 M4.75 1.83 L4.75 14.16 M11.25 1.83 L11.25 14.16"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Frame (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FrameIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
