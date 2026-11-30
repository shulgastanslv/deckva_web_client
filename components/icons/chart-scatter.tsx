import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 2 L2 14.69 A3.31 3.31 0 0 0 5.31 18 L18 18"/><circle cx="6.96" cy="13.03" r="1.26" fill="currentColor" stroke="none"/><circle cx="9.17" cy="7.24" r="1.26" fill="currentColor" stroke="none"/><circle cx="12.20" cy="10.82" r="1.26" fill="currentColor" stroke="none"/><circle cx="15.51" cy="5.03" r="1.26" fill="currentColor" stroke="none"/><circle cx="16.06" cy="12.48" r="1.26" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.75 1.45 L1.75 11.60 A2.64 2.64 0 0 0 4.39 14.25 L14.55 14.25"/><circle cx="5.72" cy="10.27" r="1.01" fill="currentColor" stroke="none"/><circle cx="7.48" cy="5.64" r="1.01" fill="currentColor" stroke="none"/><circle cx="9.91" cy="8.51" r="1.01" fill="currentColor" stroke="none"/><circle cx="12.56" cy="3.87" r="1.01" fill="currentColor" stroke="none"/><circle cx="13.00" cy="9.83" r="1.01" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chart scatter (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChartScatterIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
