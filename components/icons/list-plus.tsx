import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 5 L17.6 5 M2 10 L9.8 10 M2 15 L9.8 15 M15 10.5 L15 15.52 M12.4 13 L17.6 13"/>';
const o16 = '<path d="M1.85 3.75 L14.33 3.75 M1.85 8.25 L8.09 8.25 M1.85 12.25 L8.09 12.25 M12.25 8.58 L12.25 12.66 M10.17 10.25 L14.33 10.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List plus (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListPlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
