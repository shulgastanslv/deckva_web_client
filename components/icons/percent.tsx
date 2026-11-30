import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M15.98 4.02 L4.02 15.98"/><circle cx="5.58" cy="5.58" r="2.34"/><circle cx="14.42" cy="14.42" r="2.34"/>';
const o16 = '<path d="M12.78 3.21 L3.21 12.78"/><circle cx="4.46" cy="4.46" r="1.87"/><circle cx="11.53" cy="11.53" r="1.87"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Percent (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PercentIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
