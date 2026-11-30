import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 12.87 L10 3.55 M5.42 7.17 L8.38 4.22 C9.27 3.33 10.72 3.33 11.61 4.22 L14.57 7.17"/><path d="M2 12.3 L2 15.15 A2.85 2.85 0 0 0 4.85 18 L15.14 18 A2.85 2.85 0 0 0 18 15.15 L18 12.3"/>';
const o16 = '<path d="M8.25 10.14 L8.25 2.69 M4.53 5.58 L6.93 3.22 C7.66 2.51 8.79 2.51 9.46 3.22 L11.67 5.58"/><path d="M1.75 9.69 L1.75 11.97 A2.28 2.28 0 0 0 4.07 14.25 L12.10 14.25 A2.28 2.28 0 0 0 14.25 11.97 L14.25 9.69"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Upload (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UploadIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
