import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 5 L18 5 M2 10 L9.2 10 M2 15 L8.4 15"/><circle cx="14" cy="13" r="2.66"/><path d="M15.97 14.85 L18 16.86"/>';
const o16 = '<path d="M1.6 3.75 L14.4 3.75 M1.6 8.25 L7.36 8.25 M1.6 12.25 L6.72 12.25"/><circle cx="11.2" cy="10.65" r="2.13"/><path d="M12.77 12.13 L14.4 13.74"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Text search (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TextSearchIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
