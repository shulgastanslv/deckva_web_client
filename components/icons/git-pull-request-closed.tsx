import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 4.32 L6 15.67 M14 10.51 L14 15.67 M12 3.03 L16.06 7.16 M16.06 3.03 L12 7.16"/><circle cx="6" cy="4.32" r="2.32" fill="currentColor" stroke="none"/><circle cx="6" cy="15.67" r="2.32" fill="currentColor" stroke="none"/><circle cx="14" cy="15.67" r="2.32" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M4.75 3.45 L4.75 12.54 M11.25 8.41 L11.25 12.54 M9.62 2.42 L12.90 5.72 M12.90 2.42 L9.62 5.72"/><circle cx="4.75" cy="3.45" r="1.85" fill="currentColor" stroke="none"/><circle cx="4.75" cy="12.54" r="1.85" fill="currentColor" stroke="none"/><circle cx="11.25" cy="12.54" r="1.85" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git pull request closed (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitPullRequestClosedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
