import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.72 10 L5.32 10 M8.7 10 L11.3 10 M14.68 10 L17.28 10 M10 1.94 L10 6.08 M7.66 4.54 L8.94 5.68 C9.54 6.21 10.45 6.21 11.05 5.68 L12.34 4.54 M10 18.06 L10 13.91 M7.66 15.46 L8.94 14.31 C9.54 13.78 10.45 13.78 11.05 14.31 L12.34 15.46"/>';
const o16 = '<path d="M2.42 8.25 L4.50 8.25 M7.21 8.25 L9.29 8.25 M11.99 8.25 L14.07 8.25 M8.25 1.80 L8.25 5.11 M6.37 3.88 L7.40 4.79 C7.88 5.22 8.61 5.22 9.09 4.79 L10.12 3.88 M8.25 14.69 L8.25 11.38 M6.37 12.61 L7.40 11.70 C7.88 11.27 8.61 11.27 9.09 11.70 L10.12 12.61"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Fold vertical (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FoldVerticalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
