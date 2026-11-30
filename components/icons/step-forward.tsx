import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 3.85 L3 16.14"/><path d="M10.47 5.61 L14.26 8.14 A2.23 2.23 0 0 1 14.26 11.85 L10.47 14.38 A2.23 2.23 0 0 1 7 12.52 L7 7.47 A2.23 2.23 0 0 1 10.47 5.61 Z"/>';
const s20 = '<path d="M3 3.85 L3 16.14"/><path d="M10.47 5.61 L14.26 8.14 A2.23 2.23 0 0 1 14.26 11.85 L10.47 14.38 A2.23 2.23 0 0 1 7 12.52 L7 7.47 A2.23 2.23 0 0 1 10.47 5.61 Z" fill="currentColor"/>';
const o16 = '<path d="M2.25 3.08 L2.25 12.91"/><path d="M8.52 4.49 L11.56 6.51 A1.78 1.78 0 0 1 11.56 9.48 L8.52 11.51 A1.78 1.78 0 0 1 5.75 10.02 L5.75 5.97 A1.78 1.78 0 0 1 8.52 4.49 Z"/>';
const s16 = '<path d="M2.25 3.08 L2.25 12.91"/><path d="M8.52 4.49 L11.56 6.51 A1.78 1.78 0 0 1 11.56 9.48 L8.52 11.51 A1.78 1.78 0 0 1 5.75 10.02 L5.75 5.97 A1.78 1.78 0 0 1 8.52 4.49 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Step forward (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function StepForwardIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
