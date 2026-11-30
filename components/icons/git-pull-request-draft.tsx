import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6 4.32 L6 15.67"/><circle cx="6" cy="4.32" r="2.32" fill="currentColor" stroke="none"/><circle cx="6" cy="15.67" r="2.32" fill="currentColor" stroke="none"/><circle cx="14.25" cy="15.67" r="2.32" fill="currentColor" stroke="none"/><circle cx="14.25" cy="4.83" r="1.18" fill="currentColor" stroke="none"/><circle cx="14.25" cy="9.74" r="1.18" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M4.75 3.45 L4.75 12.54"/><circle cx="4.75" cy="3.45" r="1.85" fill="currentColor" stroke="none"/><circle cx="4.75" cy="12.54" r="1.85" fill="currentColor" stroke="none"/><circle cx="11.35" cy="12.54" r="1.85" fill="currentColor" stroke="none"/><circle cx="11.35" cy="3.87" r="1" fill="currentColor" stroke="none"/><circle cx="11.35" cy="7.79" r="1" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git pull request draft (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitPullRequestDraftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
