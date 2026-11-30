import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 4.32 L6 15.67 M14.25 5.87 C14.25 12.06 10.12 15.67 6 15.67"/><circle cx="6" cy="4.32" r="2.32" fill="currentColor" stroke="none"/><circle cx="6" cy="15.67" r="2.32" fill="currentColor" stroke="none"/><circle cx="14.25" cy="5.87" r="2.32" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M4.75 3.45 L4.75 12.54 M11.35 4.69 C11.35 9.65 8.05 12.54 4.75 12.54"/><circle cx="4.75" cy="3.45" r="1.85" fill="currentColor" stroke="none"/><circle cx="4.75" cy="12.54" r="1.85" fill="currentColor" stroke="none"/><circle cx="11.35" cy="4.69" r="1.85" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Branch (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BranchIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
