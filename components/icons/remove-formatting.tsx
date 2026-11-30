import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 5.15 L3 3.96 C3 3.43 3.43 3 3.96 3 L16.03 3 C16.56 3 17 3.43 17 3.96 L17 5.15 M10.53 3 L6.5 17 M3.80 17 L9.19 17 M12.96 12.42 L17.26 16.73 M17.26 12.42 L12.96 16.73"/>';
const o16 = '<path d="M2.75 4.36 L2.75 3.47 C2.75 3.07 3.07 2.75 3.47 2.75 L12.52 2.75 C12.92 2.75 13.25 3.07 13.25 3.47 L13.25 4.36 M8.40 2.75 L5.37 13.25 M3.35 13.25 L7.39 13.25 M10.22 9.81 L13.45 13.04 M13.45 9.81 L10.22 13.04"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Remove formatting (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RemoveFormattingIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
