import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.65 3 L5.34 3 C7.62 3 8 3.25 8 4.77 L8 5.34 C8 7.62 7.62 8 5.34 8 L4.65 8 C2.37 8 2 7.62 2 5.34 L2 4.77 C2 3.25 2.37 3 4.65 3 Z"/><path d="M2.28 14.72 L3.38 15.74 C3.88 16.19 4.68 16.19 5.18 15.74 L8 13.04 M11.12 5 L17.88 5 M11.12 15 L17.88 15"/>';
const o16 = '<path d="M3.74 2.25 L4.25 2.25 C5.96 2.25 6.25 2.50 6.25 4.02 L6.25 4.53 C6.25 6.43 5.96 6.75 4.25 6.75 L3.74 6.75 C2.03 6.75 1.75 6.43 1.75 4.53 L1.75 4.02 C1.75 2.50 2.03 2.25 3.74 2.25 Z"/><path d="M1.96 11.55 L2.79 12.34 C3.16 12.70 3.76 12.70 4.14 12.34 L6.25 10.35 M8.74 4.25 L14.15 4.25 M8.74 11.75 L14.15 11.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List todo (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListTodoIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
