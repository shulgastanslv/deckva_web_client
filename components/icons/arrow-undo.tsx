import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.4 2.84 L4.71 5.52 C3.89 6.34 3.89 7.67 4.71 8.49 L7.4 11.23 M4.10 7 L12.34 7 A4.42 4.42 0 0 1 12.34 16 L9.48 16"/>';
const o16 = '<path d="M5.92 2.42 L3.76 4.57 C3.11 5.22 3.11 6.27 3.76 6.91 L5.92 9.04 M3.28 5.75 L9.87 5.75 A3.53 3.53 0 0 1 9.87 12.75 L7.58 12.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow undo (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowUndoIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
