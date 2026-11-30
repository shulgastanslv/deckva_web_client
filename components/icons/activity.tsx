import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.2 10 L5.32 10 L7.66 4.28 L12.34 15.72 L14.68 10 L17.8 10"/>';
const o16 = '<path d="M1.76 8.25 L4.25 8.25 L6.12 3.67 L9.87 12.82 L11.74 8.25 L14.24 8.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Activity (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ActivityIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
