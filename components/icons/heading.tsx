import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 3.5 L5 16.5 M15 3.5 L15 16.5 M5 10 L15 10"/>';
const o16 = '<path d="M3.75 3.05 L3.75 13.45 M12.25 3.05 L12.25 13.45 M3.75 8.25 L12.25 8.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Heading (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HeadingIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
