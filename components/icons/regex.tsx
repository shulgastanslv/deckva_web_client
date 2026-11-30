import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="4.42" cy="14.94" r="2.08" fill="currentColor" stroke="none"/><path d="M13 11.82 L13 2.98 M9.17 9.61 L16.82 5.19 M9.17 5.19 L16.82 9.61"/>';
const o16 = '<circle cx="3.38" cy="11.95" r="1.66" fill="currentColor" stroke="none"/><path d="M10.25 9.45 L10.25 2.38 M7.18 7.68 L13.31 4.15 M7.18 4.15 L13.31 7.68"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Regex (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RegexIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
