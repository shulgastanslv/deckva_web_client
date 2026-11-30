import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.5 6 L5.5 6 M9 6 L16.5 6 M3.5 10 L5.5 10 M9 10 L16.5 10 M3.5 15 L5.5 15 M9 15 L16.5 15"/>';
const o16 = '<path d="M2.8 4.25 L4.4 4.25 M7.2 4.25 L13.2 4.25 M2.8 8.25 L4.4 8.25 M7.2 8.25 L13.2 8.25 M2.8 11.75 L4.4 11.75 M7.2 11.75 L13.2 11.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Logs (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LogsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
