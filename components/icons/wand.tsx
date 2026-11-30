import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.93 17.06 L10.54 9.45"/><path d="M13.80 0.76 Q14.62 5.38 19.24 6.19 Q14.62 7.01 13.80 11.63 Q12.98 7.01 8.37 6.19 Q12.98 5.38 13.80 0.76 Z" fill="currentColor"/>';
const o16 = '<path d="M2.34 13.65 L8.43 7.56"/><path d="M11.04 0.60 Q11.69 4.30 15.39 4.95 Q11.69 5.60 11.04 9.30 Q10.39 5.60 6.69 4.95 Q10.39 4.30 11.04 0.60 Z" fill="currentColor"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Wand (AI). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WandIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
