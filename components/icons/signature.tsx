import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.26 13 C3.86 10.33 4.93 2.86 7.06 2.86 C8.93 2.86 7.6 12.46 9.73 12.46 C11.33 12.46 11.86 9 13.2 9 C14.26 9 14.26 12.2 15.86 12.2 C16.82 12.2 17.46 11.66 18 11.13 M2 17 L18 17"/>';
const o16 = '<path d="M1.81 10.55 C3.09 8.41 3.94 2.44 5.65 2.44 C7.14 2.44 6.08 10.12 7.78 10.12 C9.06 10.12 9.49 7.35 10.56 7.35 C11.41 7.35 11.41 9.91 12.69 9.91 C13.46 9.91 13.97 9.48 14.4 9.05 M1.6 13.75 L14.4 13.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Signature (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SignatureIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
