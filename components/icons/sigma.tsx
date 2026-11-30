import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M15 5.69 L15 4.61 A1.56 1.56 0 0 0 13.44 3 L4.86 3 L10.06 10 L4.86 17 L13.44 17 A1.56 1.56 0 0 0 15 15.38 L15 14.30"/>';
const o16 = '<path d="M12.25 4.76 L12.25 3.96 A1.24 1.24 0 0 0 11.00 2.75 L4.13 2.75 L8.29 8 L4.13 13.25 L11.00 13.25 A1.24 1.24 0 0 0 12.25 12.03 L12.25 11.23"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Sigma (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SigmaIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
