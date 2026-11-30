import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M16.46 5.74 L12.79 14.30 A1.34 1.34 0 0 1 10.28 14.2 L9.33 11.37 A1.12 1.12 0 0 0 8.62 10.66 L5.8 9.72 A1.34 1.34 0 0 1 5.69 7.20 L14.25 3.53 A1.68 1.68 0 0 1 16.46 5.74 Z"/>';
const s20 = '<path d="M16.46 5.74 L12.79 14.30 A1.34 1.34 0 0 1 10.28 14.2 L9.33 11.37 A1.12 1.12 0 0 0 8.62 10.66 L5.8 9.72 A1.34 1.34 0 0 1 5.69 7.20 L14.25 3.53 A1.68 1.68 0 0 1 16.46 5.74 Z" fill="currentColor"/>';
const o16 = '<path d="M13.17 4.59 L10.23 11.44 A1.07 1.07 0 0 1 8.22 11.36 L7.47 9.09 A0.89 0.89 0 0 0 6.90 8.53 L4.64 7.77 A1.07 1.07 0 0 1 4.55 5.76 L11.40 2.82 A1.34 1.34 0 0 1 13.17 4.59 Z"/>';
const s16 = '<path d="M13.17 4.59 L10.23 11.44 A1.07 1.07 0 0 1 8.22 11.36 L7.47 9.09 A0.89 0.89 0 0 0 6.90 8.53 L4.64 7.77 A1.07 1.07 0 0 1 4.55 5.76 L11.40 2.82 A1.34 1.34 0 0 1 13.17 4.59 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Navigation (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function NavigationIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
