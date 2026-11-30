import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M14.71 5.83 C14.71 1.45 8 1.45 8 5.83 L8 17 M4.64 17 L15.22 17 M4.64 11 L12.38 11"/>';
const o16 = '<path d="M12.11 4.62 C12.11 1.11 6.75 1.11 6.75 4.62 L6.75 13.75 M4.06 13.75 L12.53 13.75 M4.06 8.75 L10.26 8.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Pound sterling (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PoundSterlingIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
