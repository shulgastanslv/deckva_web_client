import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z"/>';
const s20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.88 18 8.2 L18 11.8 C18 17.12 17.12 18 11.8 18 L8.2 18 C2.88 18 2 17.12 2 11.8 L2 8.2 C2 2.88 2.88 2 8.2 2 Z" fill="currentColor"/>';
const o16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.43 1.75 6.59 1.75 Z"/>';
const s16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.43 14.25 6.59 L14.25 9.40 C14.25 13.56 13.56 14.25 9.40 14.25 L6.59 14.25 C2.43 14.25 1.75 13.56 1.75 9.40 L1.75 6.59 C1.75 2.43 2.43 1.75 6.59 1.75 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Square (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SquareIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
