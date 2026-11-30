import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.72 10 L5.32 10 M8.7 10 L11.3 10 M14.68 10 L17.28 10 M10 6.62 L10 2.47 M7.66 4.02 L8.94 2.87 C9.54 2.34 10.45 2.34 11.05 2.87 L12.34 4.02 M10 13.38 L10 17.52 M7.66 15.98 L8.94 17.12 C9.54 17.65 10.45 17.65 11.05 17.12 L12.34 15.98"/>';
const o16 = '<path d="M2.42 8.25 L4.50 8.25 M7.21 8.25 L9.29 8.25 M11.99 8.25 L14.07 8.25 M8.25 5.54 L8.25 2.23 M6.37 3.46 L7.40 2.55 C7.88 2.12 8.61 2.12 9.09 2.55 L10.12 3.46 M8.25 10.95 L8.25 14.27 M6.37 13.03 L7.40 13.94 C7.88 14.37 8.61 14.37 9.09 13.94 L10.12 13.03"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Unfold vertical (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UnfoldVerticalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
