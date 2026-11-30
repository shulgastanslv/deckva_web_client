import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.92 3 L5.96 3 C3.42 3 3 3.42 3 5.96 L3 11.99 C3 16.28 3.71 17 8.00 17 L14.03 17 C16.58 17 17 16.58 17 14.03 L17 11.07"/><path d="M12.15 3 L14.84 3 C16.03 3 17 3.96 17 5.15 L17 7.84 M16.36 3.63 L10 10"/>';
const o16 = '<path d="M7.11 2.25 L4.68 2.25 C2.59 2.25 2.25 2.59 2.25 4.68 L2.25 9.63 C2.25 13.16 2.83 13.75 6.36 13.75 L11.31 13.75 C13.40 13.75 13.75 13.40 13.75 11.31 L13.75 8.88"/><path d="M9.76 2.25 L11.98 2.25 C12.95 2.25 13.75 3.04 13.75 4.01 L13.75 6.23 M13.23 2.76 L8 8"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** External link (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ExternalLinkIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
