import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 4.06 L5 15.8 M13.58 5.13 C13.58 10.46 9.82 14.2 5 14.2 M16 12.6 L16 17.4 M13.58 15 L18.4 15"/><circle cx="5" cy="4.06" r="2.13" fill="currentColor" stroke="none"/><circle cx="5" cy="15.8" r="2.13" fill="currentColor" stroke="none"/><circle cx="13.58" cy="5.13" r="2.13" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M3.75 3.50 L3.75 12.89 M10.38 4.35 C10.38 8.62 7.48 11.61 3.75 11.61 M12.25 10.33 L12.25 14.17 M10.38 12.25 L14.17 12.25"/><circle cx="3.75" cy="3.50" r="1.70" fill="currentColor" stroke="none"/><circle cx="3.75" cy="12.89" r="1.70" fill="currentColor" stroke="none"/><circle cx="10.38" cy="4.35" r="1.70" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git branch plus (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitBranchPlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
