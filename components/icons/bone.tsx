import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.18 11.38 L11.38 6.18 A2.20 2.20 -45 1 1 14.50 5.49 A2.20 2.20 -45 1 1 13.81 8.61 L8.61 13.81 A2.20 2.20 -45 1 1 5.49 14.50 A2.20 2.20 -45 1 1 6.18 11.38 Z"/>';
const s20 = '<path d="M6.18 11.38 L11.38 6.18 A2.20 2.20 -45 1 1 14.50 5.49 A2.20 2.20 -45 1 1 13.81 8.61 L8.61 13.81 A2.20 2.20 -45 1 1 5.49 14.50 A2.20 2.20 -45 1 1 6.18 11.38 Z" fill="currentColor"/>';
const o16 = '<path d="M4.95 9.10 L9.10 4.95 A1.76 1.76 -45 1 1 11.60 4.39 A1.76 1.76 -45 1 1 11.04 6.89 L6.89 11.04 A1.76 1.76 -45 1 1 4.39 11.60 A1.76 1.76 -45 1 1 4.95 9.10 Z"/>';
const s16 = '<path d="M4.95 9.10 L9.10 4.95 A1.76 1.76 -45 1 1 11.60 4.39 A1.76 1.76 -45 1 1 11.04 6.89 L6.89 11.04 A1.76 1.76 -45 1 1 4.39 11.60 A1.76 1.76 -45 1 1 4.95 9.10 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bone (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BoneIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
