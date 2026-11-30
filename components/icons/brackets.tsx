import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8 3 L6 3 A2.08 2.08 0 0 0 4 5 L4 15 A2.08 2.08 0 0 0 6 17 L8 17 M12 3 L14 3 A2.08 2.08 0 0 1 16 5 L16 15 A2.08 2.08 0 0 1 14 17 L12 17"/>';
const o16 = '<path d="M6.41 2.25 L4.83 2.25 A1.66 1.66 0 0 0 3.25 3.89 L3.25 12.10 A1.66 1.66 0 0 0 4.83 13.75 L6.41 13.75 M9.58 2.25 L11.16 2.25 A1.66 1.66 0 0 1 12.75 3.89 L12.75 12.10 A1.66 1.66 0 0 1 11.16 13.75 L9.58 13.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Brackets (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BracketsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
