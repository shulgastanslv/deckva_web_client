import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.45 4 L16.99 4 M2.45 10 L9.29 10 M2.45 15 L9.29 15"/><path d="M14.53 10.76 L17.42 12.21 A1.02 1.02 0 0 1 17.42 13.78 L14.53 15.26 A1.02 1.02 0 0 1 13 14.44 L13 11.55 A1.02 1.02 0 0 1 14.53 10.76 Z"/>';
const s20 = '<path d="M2.45 4 L16.99 4 M2.45 10 L9.29 10 M2.45 15 L9.29 15"/><path d="M14.53 10.76 L17.42 12.21 A1.02 1.02 0 0 1 17.42 13.78 L14.53 15.26 A1.02 1.02 0 0 1 13 14.44 L13 11.55 A1.02 1.02 0 0 1 14.53 10.76 Z" fill="currentColor"/>';
const o16 = '<path d="M1.81 3.25 L13.44 3.25 M1.81 7.75 L7.28 7.75 M1.81 12.25 L7.28 12.25"/><path d="M11.47 8.44 L13.79 9.74 A0.82 0.82 0 0 1 13.79 11.15 L11.47 12.46 A0.82 0.82 0 0 1 10.25 11.75 L10.25 9.14 A0.82 0.82 0 0 1 11.47 8.44 Z"/>';
const s16 = '<path d="M1.81 3.25 L13.44 3.25 M1.81 7.75 L7.28 7.75 M1.81 12.25 L7.28 12.25"/><path d="M11.47 8.44 L13.79 9.74 A0.82 0.82 0 0 1 13.79 11.15 L11.47 12.46 A0.82 0.82 0 0 1 10.25 11.75 L10.25 9.14 A0.82 0.82 0 0 1 11.47 8.44 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** List video (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListVideoIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
