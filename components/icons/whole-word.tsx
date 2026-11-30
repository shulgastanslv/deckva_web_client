import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="5.75" cy="8.94" r="2.34"/><path d="M8 6.6 L8 11.28"/><circle cx="13.83" cy="8.94" r="2.34"/><path d="M2 13.88 L2 15.18 A1.82 1.82 0 0 0 3.75 17 L16.05 17 A1.82 1.82 0 0 0 18 15.18 L18 13.88"/>';
const o16 = '<circle cx="4.87" cy="6.80" r="1.87"/><path d="M6.75 4.93 L6.75 8.67"/><circle cx="11.12" cy="6.80" r="1.87"/><path d="M1.75 10.75 L1.75 11.79 A1.45 1.45 0 0 0 3.20 13.25 L12.79 13.25 A1.45 1.45 0 0 0 14.25 11.79 L14.25 10.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Whole word (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WholeWordIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
