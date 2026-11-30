import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.52 5.61 L5.73 8.14 A2.23 2.23 0 0 0 5.73 11.85 L9.52 14.38 A2.23 2.23 0 0 0 13 12.52 L13 7.47 A2.23 2.23 0 0 0 9.52 5.61 Z"/><path d="M17 3.85 L17 16.14"/>';
const s20 = '<path d="M9.52 5.61 L5.73 8.14 A2.23 2.23 0 0 0 5.73 11.85 L9.52 14.38 A2.23 2.23 0 0 0 13 12.52 L13 7.47 A2.23 2.23 0 0 0 9.52 5.61 Z" fill="currentColor"/><path d="M17 3.85 L17 16.14"/>';
const o16 = '<path d="M7.47 4.49 L4.43 6.51 A1.78 1.78 0 0 0 4.43 9.48 L7.47 11.51 A1.78 1.78 0 0 0 10.25 10.02 L10.25 5.97 A1.78 1.78 0 0 0 7.47 4.49 Z"/><path d="M13.75 3.08 L13.75 12.91"/>';
const s16 = '<path d="M7.47 4.49 L4.43 6.51 A1.78 1.78 0 0 0 4.43 9.48 L7.47 11.51 A1.78 1.78 0 0 0 10.25 10.02 L10.25 5.97 A1.78 1.78 0 0 0 7.47 4.49 Z" fill="currentColor"/><path d="M13.75 3.08 L13.75 12.91"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Step back (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function StepBackIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
