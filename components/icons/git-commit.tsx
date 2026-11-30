import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="9.75" cy="10" r="3.25"/><path d="M1.5 10 L6.5 10 M13 10 L18 10"/>';
const o16 = '<circle cx="7.8" cy="8.25" r="2.6"/><path d="M1.2 8.25 L5.2 8.25 M10.4 8.25 L14.4 8.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git commit (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitCommitIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
