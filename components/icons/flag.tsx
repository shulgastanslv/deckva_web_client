import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4 3.18 L4 17.86"/><path d="M4 3.44 C7.18 1.86 9.83 5.54 13.02 3.96 C14.61 3.18 15.93 2.91 17 3.18 L17 11.31 C15.93 11.04 14.61 11.31 13.02 12.09 C9.83 13.67 7.18 10 4 11.57"/>';
const s20 = '<path d="M4 3.18 L4 17.86"/><path d="M4 3.44 C7.18 1.86 9.83 5.54 13.02 3.96 C14.61 3.18 15.93 2.91 17 3.18 L17 11.31 C15.93 11.04 14.61 11.31 13.02 12.09 C9.83 13.67 7.18 10 4 11.57 Z" fill="currentColor"/>';
const o16 = '<path d="M2.75 2.54 L2.75 14.29"/><path d="M2.75 2.75 C5.32 1.49 7.46 4.43 10.03 3.17 C11.32 2.54 12.39 2.33 13.25 2.54 L13.25 9.04 C12.39 8.83 11.32 9.04 10.03 9.67 C7.46 10.93 5.32 8 2.75 9.25"/>';
const s16 = '<path d="M2.75 2.54 L2.75 14.29"/><path d="M2.75 2.75 C5.32 1.49 7.46 4.43 10.03 3.17 C11.32 2.54 12.39 2.33 13.25 2.54 L13.25 9.04 C12.39 8.83 11.32 9.04 10.03 9.67 C7.46 10.93 5.32 8 2.75 9.25 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Flag (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FlagIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
