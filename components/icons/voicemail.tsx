import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="5.2" cy="9.8" r="3.2"/><circle cx="14.8" cy="9.8" r="3.2"/><path d="M5.2 13 L14.8 13"/>';
const o16 = '<circle cx="4.16" cy="8.19" r="2.56"/><circle cx="11.84" cy="8.19" r="2.56"/><path d="M4.16 10.75 L11.84 10.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Voicemail (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function VoicemailIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
