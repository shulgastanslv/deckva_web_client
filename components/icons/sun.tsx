import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="10" cy="10" r="3.2"/><path d="M15.86 10 L18 10 M14.33 14.33 L15.46 15.46 M10 15.86 L10 18 M5.66 14.33 L4.53 15.46 M4.13 10 L2 10 M5.66 5.66 L4.53 4.53 M10 4.13 L10 2 M14.33 5.66 L15.46 4.53"/>';
const s20 = '<circle cx="10" cy="10" r="3.2" fill="currentColor"/><path d="M15.86 10 L18 10 M14.33 14.33 L15.46 15.46 M10 15.86 L10 18 M5.66 14.33 L4.53 15.46 M4.13 10 L2 10 M5.66 5.66 L4.53 4.53 M10 4.13 L10 2 M14.33 5.66 L15.46 4.53"/>';
const o16 = '<circle cx="7.75" cy="7.75" r="2.56"/><path d="M12.44 7.75 L14.15 7.75 M11.22 11.22 L12.12 12.12 M7.75 12.44 L7.75 14.15 M4.28 11.22 L3.37 12.12 M3.05 7.75 L1.35 7.75 M4.28 4.28 L3.37 3.37 M7.75 3.05 L7.75 1.35 M11.22 4.28 L12.12 3.37"/>';
const s16 = '<circle cx="7.75" cy="7.75" r="2.56" fill="currentColor"/><path d="M12.44 7.75 L14.15 7.75 M11.22 11.22 L12.12 12.12 M7.75 12.44 L7.75 14.15 M4.28 11.22 L3.37 12.12 M3.05 7.75 L1.35 7.75 M4.28 4.28 L3.37 3.37 M7.75 3.05 L7.75 1.35 M11.22 4.28 L12.12 3.37"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Sun (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SunIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
