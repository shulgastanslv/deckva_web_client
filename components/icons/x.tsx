import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.8 4.8 L15.2 15.2 M15.2 4.8 L4.8 15.2"/>';
const o16 = '<path d="M3.84 3.84 L12.16 12.16 M12.16 3.84 L3.84 12.16"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** X (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function XIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
