import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.5 12.75 L5.58 5.23 C5.91 4.41 7.08 4.41 7.41 5.23 L10.5 12.75 M4 9 L9 9 M11.75 15 L12.85 16.1 C13.34 16.59 14.15 16.59 14.65 16.1 L17.75 13"/>';
const o16 = '<path d="M2 10.25 L4.46 4.23 C4.73 3.58 5.66 3.58 5.93 4.23 L8.4 10.25 M3.2 7.25 L7.2 7.25 M9.4 12.05 L10.28 12.93 C10.67 13.32 11.32 13.32 11.72 12.93 L14.2 10.45"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Spell check (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SpellCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
