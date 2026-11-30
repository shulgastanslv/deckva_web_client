import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="8.59" cy="8.59" r="7.01"/><path d="M13.93 13.93 L17.57 17.57"/>';
const o16 = '<circle cx="6.87" cy="6.87" r="5.61"/><path d="M11.14 11.14 L14.06 14.06"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Search (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SearchIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
