import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 15.46 L10 4.54 M5.27 12.73 L14.72 7.27 M5.27 7.27 L14.72 12.73"/>';
const o16 = '<path d="M8.25 12.36 L8.25 3.63 M4.46 10.18 L12.03 5.81 M4.46 5.81 L12.03 10.18"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Asterisk (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AsteriskIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
