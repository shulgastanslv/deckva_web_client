import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.72 4 L17.28 4 M2.72 10 L14.42 10 A2.86 2.86 0 0 1 14.42 16 L10.99 16 M12.34 14.09 L11.34 15.14 C10.88 15.61 10.88 16.36 11.34 16.82 L12.34 17.82 M2.72 16 L6.88 16"/>';
const o16 = '<path d="M2.17 3.25 L13.82 3.25 M2.17 8.25 L11.53 8.25 A2.28 2.28 0 0 1 11.53 12.75 L8.8 12.75 M9.87 11.31 L9.07 12.10 C8.71 12.46 8.71 13.04 9.07 13.40 L9.87 14.20 M2.17 12.75 L5.50 12.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Wrap text (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WrapTextIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
