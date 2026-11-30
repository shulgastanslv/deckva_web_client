import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.25 4 L5.25 4 A2.4 2.4 0 0 0 3 6.34 L3 13.65 A2.4 2.4 0 0 0 5.25 16 L7.25 16"/><path d="M12.75 4 L14.75 4 A2.4 2.4 0 0 1 17 6.34 L17 13.65 A2.4 2.4 0 0 1 14.75 16 L12.75 16"/><path d="M10 2.13 L10 17.86"/>';
const s20 = '<path d="M7.25 4 L5.25 4 A2.4 2.4 0 0 0 3 6.34 L3 13.65 A2.4 2.4 0 0 0 5.25 16 L7.25 16 Z" fill="currentColor"/><path d="M12.75 4 L14.75 4 A2.4 2.4 0 0 1 17 6.34 L17 13.65 A2.4 2.4 0 0 1 14.75 16 L12.75 16 Z" fill="currentColor"/><path d="M10 2.13 L10 17.86"/>';
const o16 = '<path d="M5.89 3.25 L4.17 3.25 A1.92 1.92 0 0 0 2.25 5.10 L2.25 10.89 A1.92 1.92 0 0 0 4.17 12.75 L5.89 12.75"/><path d="M10.41 3.25 L11.98 3.25 A1.92 1.92 0 0 1 13.75 5.10 L13.75 10.89 A1.92 1.92 0 0 1 11.98 12.75 L10.41 12.75"/><path d="M8.25 1.75 L8.25 14.24"/>';
const s16 = '<path d="M5.89 3.25 L4.17 3.25 A1.92 1.92 0 0 0 2.25 5.10 L2.25 10.89 A1.92 1.92 0 0 0 4.17 12.75 L5.89 12.75 Z" fill="currentColor"/><path d="M10.41 3.25 L11.98 3.25 A1.92 1.92 0 0 1 13.75 5.10 L13.75 10.89 A1.92 1.92 0 0 1 11.98 12.75 L10.41 12.75 Z" fill="currentColor"/><path d="M8.25 1.75 L8.25 14.24"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square split horizontal (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareSplitHorizontalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
