import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 1.62 L5 12.22 A2.6 2.6 0 0 0 7.77 15 L18.38 15 M15 18.38 L15 7.77 A2.6 2.6 0 0 0 12.22 5 L1.62 5"/>';
const o16 = '<path d="M4.25 1.54 L4.25 9.66 A2.08 2.08 0 0 0 6.33 11.75 L14.45 11.75 M11.75 14.45 L11.75 6.33 A2.08 2.08 0 0 0 9.66 4.25 L1.54 4.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Crop (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CropIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
