import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M14.16 5.54 C13.32 4.39 11.92 3.72 10.10 3.72 C7.66 3.72 6.1 4.96 6.1 6.84 C6.1 7.93 6.67 8.76 7.81 9.28"/><path d="M3.24 11 L16.76 11"/><path d="M13.69 13.18 C14.00 13.6 14.16 14.12 14.16 14.64 C14.16 16.30 12.54 17.24 10.05 17.24 C7.97 17.24 6.46 16.46 5.58 15.26"/>';
const o16 = '<path d="M11.32 3.88 C10.66 2.96 9.53 2.42 8.08 2.42 C6.12 2.42 4.88 3.42 4.88 4.92 C4.88 5.79 5.33 6.46 6.25 6.87"/><path d="M2.59 8.25 L13.40 8.25"/><path d="M10.95 9.99 C11.20 10.33 11.32 10.74 11.32 11.16 C11.32 12.49 10.03 13.24 8.04 13.24 C6.37 13.24 5.17 12.61 4.46 11.66"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Strikethrough (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function StrikethroughIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
