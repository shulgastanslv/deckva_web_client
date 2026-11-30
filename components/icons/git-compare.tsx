import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.25 5 L12.5 5 A2.6 2.6 0 0 1 15 7.5 L15 12.75 M10.75 15 L7.5 15 A2.6 2.6 0 0 1 5 12.5 L5 7.25"/><circle cx="5" cy="5" r="2.34" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="2.34" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M7.36 3.75 L10.12 3.75 A2.08 2.08 0 0 1 12.25 5.87 L12.25 10.33 M8.63 12.25 L5.87 12.25 A2.08 2.08 0 0 1 3.75 10.12 L3.75 5.66"/><circle cx="3.75" cy="3.75" r="1.87" fill="currentColor" stroke="none"/><circle cx="12.25" cy="12.25" r="1.87" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git compare (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitCompareIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
