import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.88 4 L11.85 4 M1.88 10 L8.44 10 M1.88 15 L8.44 15"/><path d="M15 14.5 L15 6.83 C15 6.06 15.69 5.55 16.29 5.87 L17.88 6.7"/><circle cx="12.90" cy="14.5" r="2.09"/>';
const s20 = '<path d="M1.88 4 L11.85 4 M1.88 10 L8.44 10 M1.88 15 L8.44 15"/><path d="M15 14.5 L15 6.83 C15 6.06 15.69 5.55 16.29 5.87 L17.88 6.7"/><circle cx="12.90" cy="14.5" r="2.09" fill="currentColor"/>';
const o16 = '<path d="M1.75 3.75 L9.73 3.75 M1.75 7.75 L7.00 7.75 M1.75 11.75 L7.00 11.75"/><path d="M12.25 11.35 L12.25 5.63 C12.25 5.12 12.80 4.78 13.28 5 L14.55 5.55"/><circle cx="10.57" cy="11.35" r="1.67"/>';
const s16 = '<path d="M1.75 3.75 L9.73 3.75 M1.75 7.75 L7.00 7.75 M1.75 11.75 L7.00 11.75"/><path d="M12.25 11.35 L12.25 5.63 C12.25 5.12 12.80 4.78 13.28 5 L14.55 5.55"/><circle cx="10.57" cy="11.35" r="1.67" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** List music (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListMusicIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
