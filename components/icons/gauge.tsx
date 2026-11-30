import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.93 15.79 A8.00 8.00 0 1 1 17.06 15.79"/><path d="M10 11.93 L13.31 8.62"/>';
const o16 = '<path d="M2.34 12.63 A6.40 6.40 0 1 1 13.65 12.63"/><path d="M8 9.54 L10.64 6.89"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Gauge (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GaugeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
