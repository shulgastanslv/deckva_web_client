import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.72 L10 5.32 M10 8.7 L10 11.3 M10 14.68 L10 17.28 M6.62 10 L2.47 10 M4.02 7.66 L2.87 8.94 C2.34 9.54 2.34 10.45 2.87 11.05 L4.02 12.34 M13.38 10 L17.52 10 M15.98 7.66 L17.12 8.94 C17.65 9.54 17.65 10.45 17.12 11.05 L15.98 12.34"/>';
const o16 = '<path d="M8.25 2.42 L8.25 4.50 M8.25 7.21 L8.25 9.29 M8.25 11.99 L8.25 14.07 M5.54 8.25 L2.23 8.25 M3.46 6.37 L2.55 7.40 C2.12 7.88 2.12 8.61 2.55 9.09 L3.46 10.12 M10.95 8.25 L14.27 8.25 M13.03 6.37 L13.94 7.40 C14.37 7.88 14.37 8.61 13.94 9.09 L13.03 10.12"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Unfold horizontal (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UnfoldHorizontalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
