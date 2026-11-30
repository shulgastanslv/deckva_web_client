import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.84 L10 11.11 M5.84 7 L14.16 7 M5.84 16 L14.16 16"/>';
const o16 = '<path d="M8.25 2.42 L8.25 8.95 M4.92 5.75 L11.57 5.75 M4.92 12.75 L11.57 12.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Diff (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DiffIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
