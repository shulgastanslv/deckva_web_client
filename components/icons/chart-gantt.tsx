import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 2.24 L2 15 A3.31 3.31 0 0 0 5.31 18 L18 18 M6.13 5 L11.10 5 M8.34 9 L17.44 9 M11.10 14 L16.62 14"/>';
const o16 = '<path d="M1.75 1.54 L1.75 11.62 A2.64 2.64 0 0 0 4.39 14.25 L14.55 14.25 M5.06 3.75 L9.03 3.75 M6.82 7.25 L14.10 7.25 M9.03 10.75 L13.44 10.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chart gantt (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChartGanttIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
