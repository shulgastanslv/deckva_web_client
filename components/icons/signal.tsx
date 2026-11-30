import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 16.76 L3 14.42 M8 16.76 L8 11.04 M12 16.76 L12 7.4 M17 16.76 L17 3.5"/>';
const o16 = '<path d="M2.75 13.40 L2.75 11.53 M6.25 13.40 L6.25 8.83 M9.75 13.40 L9.75 5.92 M13.25 13.40 L13.25 2.8"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Signal (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SignalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
