import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.2 5 L17.8 5 M2.2 10 L10 10 M2.2 15 L10 15 M13.12 11 L17.28 15 M17.28 11 L13.12 15"/>';
const o16 = '<path d="M1.76 3.75 L14.24 3.75 M1.76 8.25 L8 8.25 M1.76 12.25 L8 12.25 M10.49 9.05 L13.82 12.25 M13.82 9.05 L10.49 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List x (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListXIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
