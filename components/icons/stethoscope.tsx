import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.86 2 L5 2 L5 6.56 A4.27 4.27 0 0 0 13 6.56 L13 2 L14.09 2 M9 10.83 L9 13.68 A3.70 3.70 0 0 0 16 13.68 L16 12.83"/><circle cx="16" cy="10.26" r="2.56"/>';
const s20 = '<path d="M3.86 2 L5 2 L5 6.56 A4.27 4.27 0 0 0 13 6.56 L13 2 L14.09 2 M9 10.83 L9 13.68 A3.70 3.70 0 0 0 16 13.68 L16 12.83"/><circle cx="16" cy="10.26" r="2.56" fill="currentColor"/>';
const o16 = '<path d="M2.83 1.75 L3.75 1.75 L3.75 5.39 A3.42 3.42 0 0 0 10.75 5.39 L10.75 1.75 L11.65 1.75 M7.25 8.81 L7.25 11.09 A2.96 2.96 0 0 0 13.25 11.09 L13.25 10.41"/><circle cx="13.25" cy="8.36" r="2.05"/>';
const s16 = '<path d="M2.83 1.75 L3.75 1.75 L3.75 5.39 A3.42 3.42 0 0 0 10.75 5.39 L10.75 1.75 L11.65 1.75 M7.25 8.81 L7.25 11.09 A2.96 2.96 0 0 0 13.25 11.09 L13.25 10.41"/><circle cx="13.25" cy="8.36" r="2.05" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Stethoscope (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function StethoscopeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
