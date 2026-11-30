import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.72 5 L17.28 5 M2.72 10 L10.52 10 M2.72 15 L10.52 15 M12.34 13.25 L13.34 14.21 C13.78 14.64 14.51 14.63 14.95 14.18 L17.8 11.25"/>';
const o16 = '<path d="M2.17 3.75 L13.82 3.75 M2.17 8.25 L8.41 8.25 M2.17 12.25 L8.41 12.25 M9.87 10.85 L10.67 11.62 C11.03 11.96 11.61 11.95 11.96 11.59 L14.24 9.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List check (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
