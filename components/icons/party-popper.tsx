import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.73 15.55 L5.24 8.01 A1.35 1.35 0 0 1 7.48 7.48 L12.51 12.51 A1.35 1.35 0 0 1 11.98 14.75 L4.44 17.26 A1.35 1.35 0 0 1 2.73 15.55 Z"/><circle cx="13.79" cy="3.77" r="1.08" fill="currentColor" stroke="none"/><circle cx="17.31" cy="8.64" r="1.08" fill="currentColor" stroke="none"/><path d="M16.49 1.33 L17.85 2.96 M9.45 2.14 C10.27 3.50 9.45 4.58 10.54 5.66"/>';
const s20 = '<path d="M2.73 15.55 L5.24 8.01 A1.35 1.35 0 0 1 7.48 7.48 L12.51 12.51 A1.35 1.35 0 0 1 11.98 14.75 L4.44 17.26 A1.35 1.35 0 0 1 2.73 15.55 Z" fill="currentColor"/><circle cx="13.79" cy="3.77" r="1.08" fill="currentColor" stroke="none"/><circle cx="17.31" cy="8.64" r="1.08" fill="currentColor" stroke="none"/><path d="M16.49 1.33 L17.85 2.96 M9.45 2.14 C10.27 3.50 9.45 4.58 10.54 5.66"/>';
const o16 = '<path d="M2.18 12.44 L4.19 6.41 A1.08 1.08 0 0 1 5.99 5.99 L10.01 10.01 A1.08 1.08 0 0 1 9.58 11.80 L3.55 13.81 A1.08 1.08 0 0 1 2.18 12.44 Z"/><circle cx="11.03" cy="3.01" r="1" fill="currentColor" stroke="none"/><circle cx="13.84" cy="6.91" r="1" fill="currentColor" stroke="none"/><path d="M13.19 1.06 L14.28 2.36 M7.56 1.71 C8.21 2.80 7.56 3.66 8.43 4.53"/>';
const s16 = '<path d="M2.18 12.44 L4.19 6.41 A1.08 1.08 0 0 1 5.99 5.99 L10.01 10.01 A1.08 1.08 0 0 1 9.58 11.80 L3.55 13.81 A1.08 1.08 0 0 1 2.18 12.44 Z" fill="currentColor"/><circle cx="11.03" cy="3.01" r="1" fill="currentColor" stroke="none"/><circle cx="13.84" cy="6.91" r="1" fill="currentColor" stroke="none"/><path d="M13.19 1.06 L14.28 2.36 M7.56 1.71 C8.21 2.80 7.56 3.66 8.43 4.53"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Party popper (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PartyPopperIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
