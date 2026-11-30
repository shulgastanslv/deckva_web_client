import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.25 5 L16.75 5 M5.75 10 L14.25 10 M8.25 15 L11.75 15"/>';
const o16 = '<path d="M2.6 3.75 L13.4 3.75 M4.6 7.75 L11.4 7.75 M6.6 11.75 L9.4 11.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List filter (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListFilterIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
