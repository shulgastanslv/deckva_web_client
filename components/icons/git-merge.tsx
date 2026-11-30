import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 4.32 L6 15.67 M6 6.90 C6 11.29 9.61 14.12 14.25 14.12"/><circle cx="6" cy="4.32" r="2.32" fill="currentColor" stroke="none"/><circle cx="6" cy="15.67" r="2.32" fill="currentColor" stroke="none"/><circle cx="14.25" cy="14.12" r="2.32" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M4.75 3.45 L4.75 12.54 M4.75 5.52 C4.75 9.03 7.64 11.30 11.35 11.30"/><circle cx="4.75" cy="3.45" r="1.85" fill="currentColor" stroke="none"/><circle cx="4.75" cy="12.54" r="1.85" fill="currentColor" stroke="none"/><circle cx="11.35" cy="11.30" r="1.85" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git merge (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitMergeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
