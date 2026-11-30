import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10.42 A7.98 7.98 0 1 0 9.98 2.44 A8.66 8.66 0 0 0 3.99 5.00 L2.60 6.39 M2 2.44 L2 4.94 C2 6.08 2.91 7 4.05 7 L6.56 7"/>';
const o16 = '<path d="M1.75 7.98 A6.38 6.38 0 1 0 8.13 1.60 A6.93 6.93 0 0 0 3.34 3.65 L2.23 4.76 M1.75 1.60 L1.75 3.60 C1.75 4.51 2.48 5.25 3.39 5.25 L5.39 5.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Undo (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UndoIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
