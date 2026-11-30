import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 4.45 L6 15.80 M14 15.80 L14 8.06 A2.06 2.06 0 0 0 12 6 L10.21 6 M11.5 4.19 L10.53 5.18 C10.10 5.63 10.10 6.36 10.53 6.81 L11.5 7.80"/><circle cx="6" cy="4.45" r="2.32" fill="currentColor" stroke="none"/><circle cx="6" cy="15.80" r="2.32" fill="currentColor" stroke="none"/><circle cx="14" cy="15.80" r="2.32" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M4.75 3.51 L4.75 12.59 M11.25 12.59 L11.25 6.40 A1.65 1.65 0 0 0 9.62 4.75 L8.17 4.75 M9.21 3.30 L8.43 4.1 C8.08 4.45 8.08 5.04 8.43 5.40 L9.21 6.19"/><circle cx="4.75" cy="3.51" r="1.85" fill="currentColor" stroke="none"/><circle cx="4.75" cy="12.59" r="1.85" fill="currentColor" stroke="none"/><circle cx="11.25" cy="12.59" r="1.85" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git pull request (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitPullRequestIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
