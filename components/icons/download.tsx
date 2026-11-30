import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.04 L10 11.35 M5.42 7.74 L8.38 10.68 C9.27 11.57 10.72 11.57 11.61 10.68 L14.57 7.74"/><path d="M2 12.3 L2 15.15 A2.85 2.85 0 0 0 4.85 18 L15.14 18 A2.85 2.85 0 0 0 18 15.15 L18 12.3"/>';
const o16 = '<path d="M8.25 1.48 L8.25 8.93 M4.53 6.04 L6.93 8.4 C7.66 9.11 8.79 9.11 9.46 8.4 L11.67 6.04"/><path d="M1.75 9.69 L1.75 11.97 A2.28 2.28 0 0 0 4.07 14.25 L12.10 14.25 A2.28 2.28 0 0 0 14.25 11.97 L14.25 9.69"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Download (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DownloadIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
