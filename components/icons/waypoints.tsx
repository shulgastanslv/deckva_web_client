import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.55 5.51 L5.51 8.55 M6.12 10 L13.87 10 M14.49 11.44 L11.44 14.49"/><circle cx="10" cy="4.06" r="2.06"/><circle cx="4.06" cy="10" r="2.06"/><circle cx="15.93" cy="10" r="2.06"/><circle cx="10" cy="15.93" r="2.06"/>';
const s20 = '<path d="M8.55 5.51 L5.51 8.55 M6.12 10 L13.87 10 M14.49 11.44 L11.44 14.49"/><circle cx="10" cy="4.06" r="2.06" fill="currentColor"/><circle cx="4.06" cy="10" r="2.06" fill="currentColor"/><circle cx="15.93" cy="10" r="2.06" fill="currentColor"/><circle cx="10" cy="15.93" r="2.06" fill="currentColor"/>';
const o16 = '<path d="M6.84 4.65 L4.40 7.09 M4.90 8.25 L11.09 8.25 M11.59 9.40 L9.15 11.84"/><circle cx="8" cy="3.50" r="1.65"/><circle cx="3.25" cy="8.25" r="1.65"/><circle cx="12.74" cy="8.25" r="1.65"/><circle cx="8" cy="12.99" r="1.65"/>';
const s16 = '<path d="M6.84 4.65 L4.40 7.09 M4.90 8.25 L11.09 8.25 M11.59 9.40 L9.15 11.84"/><circle cx="8" cy="3.50" r="1.65" fill="currentColor"/><circle cx="3.25" cy="8.25" r="1.65" fill="currentColor"/><circle cx="12.74" cy="8.25" r="1.65" fill="currentColor"/><circle cx="8" cy="12.99" r="1.65" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Waypoints (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WaypointsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
