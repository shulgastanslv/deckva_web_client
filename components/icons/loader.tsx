import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.02 A7.98 7.98 0 1 1 2.02 10"/>';
const o16 = '<path d="M8 1.61 A6.38 6.38 0 1 1 1.61 8"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Loader (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LoaderIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
