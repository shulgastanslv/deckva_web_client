import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.41 5.7 L2.73 8.37 C1.84 9.27 1.84 10.72 2.73 11.62 L5.41 14.3 M14.58 5.7 L17.26 8.37 C18.16 9.27 18.16 10.72 17.26 11.62 L14.58 14.3 M11.72 3.12 L8.28 16.87"/>';
const o16 = '<path d="M4.33 4.56 L2.18 6.70 C1.47 7.41 1.47 8.58 2.18 9.29 L4.33 11.44 M11.66 4.56 L13.81 6.70 C14.52 7.41 14.52 8.58 13.81 9.29 L11.66 11.44 M9.37 2.49 L6.62 13.50"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Code xml (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CodeXmlIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
