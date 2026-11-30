import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.72 L10 5.32 M10 8.7 L10 11.3 M10 14.68 L10 17.28 M1.94 10 L6.08 10 M4.54 7.66 L5.68 8.94 C6.21 9.54 6.21 10.45 5.68 11.05 L4.54 12.34 M18.06 10 L13.91 10 M15.46 7.66 L14.31 8.94 C13.78 9.54 13.78 10.45 14.31 11.05 L15.46 12.34"/>';
const o16 = '<path d="M8.25 2.42 L8.25 4.50 M8.25 7.21 L8.25 9.29 M8.25 11.99 L8.25 14.07 M1.80 8.25 L5.11 8.25 M3.88 6.37 L4.79 7.40 C5.22 7.88 5.22 8.61 4.79 9.09 L3.88 10.12 M14.69 8.25 L11.38 8.25 M12.61 6.37 L11.70 7.40 C11.27 7.88 11.27 8.61 11.70 9.09 L12.61 10.12"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Fold horizontal (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FoldHorizontalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
