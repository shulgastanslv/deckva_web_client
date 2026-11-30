import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="4.83" cy="16" r="2.32"/><circle cx="15.16" cy="4" r="2.32"/><path d="M7.16 16 L13.35 16 A2.83 2.83 0 0 0 13.35 10 L6.64 10 A2.83 2.83 0 0 1 6.64 4 L12.83 4"/>';
const s20 = '<circle cx="4.83" cy="16" r="2.32" fill="currentColor"/><circle cx="15.16" cy="4" r="2.32" fill="currentColor"/><path d="M7.16 16 L13.35 16 A2.83 2.83 0 0 0 13.35 10 L6.64 10 A2.83 2.83 0 0 1 6.64 4 L12.83 4"/>';
const o16 = '<circle cx="3.87" cy="12.75" r="1.85"/><circle cx="12.12" cy="3.25" r="1.85"/><path d="M5.72 12.75 L10.68 12.75 A2.27 2.27 0 0 0 10.68 8.25 L5.31 8.25 A2.27 2.27 0 0 1 5.31 3.25 L10.27 3.25"/>';
const s16 = '<circle cx="3.87" cy="12.75" r="1.85" fill="currentColor"/><circle cx="12.12" cy="3.25" r="1.85" fill="currentColor"/><path d="M5.72 12.75 L10.68 12.75 A2.27 2.27 0 0 0 10.68 8.25 L5.31 8.25 A2.27 2.27 0 0 1 5.31 3.25 L10.27 3.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Route (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RouteIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
