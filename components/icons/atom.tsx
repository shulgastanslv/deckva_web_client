import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="9.72" cy="10" r="1.46" fill="currentColor" stroke="none"/><path d="M3.89 2.53 A9.47 3.89 52 1 0 15.56 17.46 A9.47 3.89 52 1 0 3.89 2.53 Z"/><path d="M3.89 17.46 A9.47 3.89 -52 1 0 15.56 2.53 A9.47 3.89 -52 1 0 3.89 17.46 Z"/>';
const o16 = '<circle cx="7.78" cy="8" r="1.16" fill="currentColor" stroke="none"/><path d="M3.11 2.02 A7.57 3.11 52 1 0 12.44 13.97 A7.57 3.11 52 1 0 3.11 2.02 Z"/><path d="M3.11 13.97 A7.57 3.11 -52 1 0 12.44 2.02 A7.57 3.11 -52 1 0 3.11 13.97 Z"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Atom (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AtomIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
