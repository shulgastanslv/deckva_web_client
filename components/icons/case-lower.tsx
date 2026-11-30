import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="5.35" cy="12.1" r="2.65"/><path d="M8 9.45 L8 14.75 M12 5 L12 14.75"/><circle cx="14.65" cy="12.1" r="2.65"/>';
const o16 = '<circle cx="4.13" cy="9.68" r="2.12"/><path d="M6.25 7.56 L6.25 11.8 M9.25 4 L9.25 11.8"/><circle cx="11.37" cy="9.68" r="2.12"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Case lower (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CaseLowerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
