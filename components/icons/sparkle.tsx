import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2 Q11.2 8.8 18 10 Q11.2 11.2 10 18 Q8.8 11.2 2 10 Q8.8 8.8 10 2 Z"/>';
const s20 = '<path d="M10 2 Q11.2 8.8 18 10 Q11.2 11.2 10 18 Q8.8 11.2 2 10 Q8.8 8.8 10 2 Z" fill="currentColor"/>';
const o16 = '<path d="M8 1.6 Q8.96 7.04 14.4 8 Q8.96 8.96 8 14.4 Q7.04 8.96 1.6 8 Q7.04 7.04 8 1.6 Z"/>';
const s16 = '<path d="M8 1.6 Q8.96 7.04 14.4 8 Q8.96 8.96 8 14.4 Q7.04 8.96 1.6 8 Q7.04 7.04 8 1.6 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Sparkle (AI). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SparkleIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
