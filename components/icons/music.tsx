import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7 15.7 L7 6.41 C7 5.34 7.72 4.42 8.74 4.18 L14.67 2.83 C15.86 2.56 17 3.49 17 4.75 L17 13.42"/><circle cx="4.43" cy="15.7" r="2.56"/><circle cx="14.5" cy="13.42" r="2.56"/>';
const s20 = '<path d="M7 15.7 L7 6.41 C7 5.34 7.72 4.42 8.74 4.18 L14.67 2.83 C15.86 2.56 17 3.49 17 4.75 L17 13.42"/><circle cx="4.43" cy="15.7" r="2.56" fill="currentColor"/><circle cx="14.5" cy="13.42" r="2.56" fill="currentColor"/>';
const o16 = '<path d="M5.25 12.56 L5.25 5.13 C5.25 4.27 5.86 3.53 6.72 3.35 L11.77 2.26 C12.78 2.05 13.75 2.79 13.75 3.80 L13.75 10.73"/><circle cx="3.19" cy="12.56" r="2.05"/><circle cx="11.62" cy="10.73" r="2.05"/>';
const s16 = '<path d="M5.25 12.56 L5.25 5.13 C5.25 4.27 5.86 3.53 6.72 3.35 L11.77 2.26 C12.78 2.05 13.75 2.79 13.75 3.80 L13.75 10.73"/><circle cx="3.19" cy="12.56" r="2.05" fill="currentColor"/><circle cx="11.62" cy="10.73" r="2.05" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Music (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MusicIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
