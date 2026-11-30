import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.57 2 A2.56 2.56 0 0 0 2 4.64 M15.42 2 A2.56 2.56 0 0 1 18 4.64 M18 15.35 A2.56 2.56 0 0 1 15.42 18 M4.57 18 A2.56 2.56 0 0 1 2 15.35 M8.28 2 L11.71 2 M8.28 18 L11.71 18 M2 8.36 L2 11.63 M18 8.36 L18 11.63 M6.28 7 L13.71 7 M6.28 10 L13.71 10 M6.28 13 L11.14 13"/>';
const o16 = '<path d="M3.75 1.75 A2.05 2.05 0 0 0 1.75 3.60 M12.24 1.75 A2.05 2.05 0 0 1 14.25 3.60 M14.25 12.39 A2.05 2.05 0 0 1 12.24 14.25 M3.75 14.25 A2.05 2.05 0 0 1 1.75 12.39 M6.66 1.75 L9.33 1.75 M6.66 14.25 L9.33 14.25 M1.75 6.61 L1.75 9.61 M14.25 6.61 L14.25 9.61 M5.09 5.25 L10.90 5.25 M5.09 8.25 L10.90 8.25 M5.09 10.75 L8.89 10.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Text select (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TextSelectIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
