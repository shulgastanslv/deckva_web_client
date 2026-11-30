import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M12.6 2.84 L15.28 5.52 C16.10 6.34 16.10 7.67 15.28 8.49 L12.6 11.23 M15.89 7 L7.66 7 A4.42 4.42 0 0 0 7.66 16 L10.52 16"/>';
const o16 = '<path d="M10.08 2.42 L12.23 4.57 C12.88 5.22 12.88 6.27 12.23 6.91 L10.08 9.04 M12.71 5.75 L6.12 5.75 A3.53 3.53 0 0 0 6.12 12.75 L8.41 12.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow redo (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowRedoIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
