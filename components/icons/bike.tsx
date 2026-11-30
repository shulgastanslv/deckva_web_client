import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="4.8" cy="13.98" r="3.12"/><circle cx="15.72" cy="13.98" r="3.12"/><path d="M4.8 13.98 L7.83 8.99 C8.21 8.37 8.88 8 9.60 8 L12.16 8 C13.04 8 13.83 8.56 14.12 9.39 L15.72 13.98 M8.59 8.26 L11.04 13.98 M12.86 5 L14.68 5 M13.64 5 L13.36 8.38"/>';
const o16 = '<circle cx="3.84" cy="11.03" r="2.49"/><circle cx="12.57" cy="11.03" r="2.49"/><path d="M3.84 11.03 L6.26 7.04 C6.56 6.55 7.10 6.25 7.68 6.25 L9.72 6.25 C10.43 6.25 11.06 6.69 11.30 7.36 L12.57 11.03 M6.87 6.46 L8.83 11.03 M10.28 4.25 L11.74 4.25 M10.91 4.25 L10.69 6.55"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Bike (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BikeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
