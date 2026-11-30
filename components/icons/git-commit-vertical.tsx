import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="10" r="3.25"/><path d="M10 2.25 L10 6.75 M10 13.25 L10 17.75"/>';
const o16 = '<circle cx="8.25" cy="8" r="2.6"/><path d="M8.25 1.8 L8.25 5.4 M8.25 10.6 L8.25 14.2"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git commit vertical (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitCommitVerticalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
