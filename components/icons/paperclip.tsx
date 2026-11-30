import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M16.27 9.14 L10.11 15.30 A3.70 3.70 0 0 1 4.87 10.05 L11.31 3.61 A2.56 2.56 0 0 1 14.93 7.24 L8.57 13.59 A1.25 1.25 0 0 1 6.80 11.82 L12.56 6.06"/>';
const o16 = '<path d="M13.01 7.31 L8.09 12.24 A2.96 2.96 0 0 1 3.89 8.04 L9.04 2.89 A2.05 2.05 0 0 1 11.94 5.79 L6.86 10.87 A1.00 1.00 0 0 1 5.44 9.45 L10.05 4.85"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Paperclip (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PaperclipIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
