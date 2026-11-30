import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M16.56 3 L7.88 3 A3.9 3.9 0 0 0 7.88 11 L11 11 M11 3 L11 16.72 M15 3 L15 16.72"/>';
const o16 = '<path d="M12.99 2.75 L6.25 2.75 A3.12 3.12 0 0 0 6.25 8.75 L8.75 8.75 M8.75 2.75 L8.75 13.32 M11.75 2.75 L11.75 13.32"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Pilcrow (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PilcrowIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
