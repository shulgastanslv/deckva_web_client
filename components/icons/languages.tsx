import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="6.75" cy="2.5" r="0.9" fill="currentColor" stroke="none"/><path d="M2.75 5 L10.75 5 M4.5 5 C5.3 8.15 7.4 10.3 10.25 11.25 M9 5 C8.2 8.15 6.1 10.3 3.25 11.25 M10.75 17.75 L13.30 11.71 C13.66 10.88 14.83 10.88 15.19 11.71 L17.75 17.75 M12 15 L16.5 15"/>';
const o16 = '<circle cx="5.4" cy="2.25" r="1" fill="currentColor" stroke="none"/><path d="M2.2 4.25 L8.6 4.25 M3.6 4.25 C4.24 6.77 5.92 8.49 8.2 9.25 M7.2 4.25 C6.56 6.77 4.88 8.49 2.6 9.25 M8.6 14.45 L10.64 9.62 C10.93 8.96 11.87 8.96 12.15 9.62 L14.2 14.45 M9.6 12.25 L13.2 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Languages (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LanguagesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
