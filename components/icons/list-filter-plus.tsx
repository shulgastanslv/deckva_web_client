import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.25 6 L16.25 6 M6.25 10 L14.25 10 M8.25 14 L10.25 14 M15 12.11 L15 16 M13 14 L17 14"/>';
const o16 = '<path d="M3.15 4.25 L12.75 4.25 M4.75 7.75 L11.15 7.75 M6.35 11.25 L7.95 11.25 M11.75 9.60 L11.75 12.85 M10.15 11.25 L13.35 11.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List filter plus (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListFilterPlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
