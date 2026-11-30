import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.99 2 L7.78 2 C9.66 2 10.2 2.22 11.53 3.55 L14.52 6.54 C17.47 9.49 17.47 10.46 14.52 13.41 L13.41 14.52 C10.46 17.47 9.49 17.47 6.54 14.52 L3.55 11.53 C2.22 10.2 2 9.66 2 7.78 L2 5.99 C2 2.56 2.56 2 5.99 2 Z"/><circle cx="6.56" cy="6.56" r="1.59"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="6.56" cy="6.56" r="1.82" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M5.99 2 L7.78 2 C9.66 2 10.2 2.22 11.53 3.55 L14.52 6.54 C17.47 9.49 17.47 10.46 14.52 13.41 L13.41 14.52 C10.46 17.47 9.49 17.47 6.54 14.52 L3.55 11.53 C2.22 10.2 2 9.66 2 7.78 L2 5.99 C2 2.56 2.56 2 5.99 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.94 1.75 L6.37 1.75 C7.88 1.75 8.31 1.92 9.37 2.99 L11.76 5.38 C14.12 7.74 14.12 8.52 11.76 10.88 L10.88 11.76 C8.52 14.12 7.74 14.12 5.38 11.76 L2.99 9.37 C1.92 8.31 1.75 7.88 1.75 6.37 L1.75 4.94 C1.75 2.20 2.20 1.75 4.94 1.75 Z"/><circle cx="5.39" cy="5.39" r="1.27"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="5.39" cy="5.39" r="1.45" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M4.94 1.75 L6.37 1.75 C7.88 1.75 8.31 1.92 9.37 2.99 L11.76 5.38 C14.12 7.74 14.12 8.52 11.76 10.88 L10.88 11.76 C8.52 14.12 7.74 14.12 5.38 11.76 L2.99 9.37 C1.92 8.31 1.75 7.88 1.75 6.37 L1.75 4.94 C1.75 2.20 2.20 1.75 4.94 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Tag (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TagIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
