import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 17.78 L10 12.58 C10 11.02 9.42 9.87 8.56 8.94 L4.50 4.54 M10 12.58 C10 11.02 10.67 9.87 11.68 8.94 L16.41 4.54 M4 8.16 L4 5.87 C4 4.83 4.77 4 5.72 4 L7.84 4 M12.52 4 L14.98 4 C16.09 4 17 4.83 17 5.87 L17 8.16"/>';
const o16 = '<path d="M8.25 14.27 L8.25 10.11 C8.25 8.86 7.72 7.95 6.93 7.20 L3.21 3.68 M8.25 10.11 C8.25 8.86 8.73 7.95 9.45 7.20 L12.82 3.68 M2.75 6.57 L2.75 4.74 C2.75 3.92 3.45 3.25 4.33 3.25 L6.27 3.25 M10.05 3.25 L11.81 3.25 C12.60 3.25 13.25 3.92 13.25 4.74 L13.25 6.57"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Split (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SplitIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
