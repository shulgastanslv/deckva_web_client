import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.47 4.92 Q9.46 10.53 15.07 11.52 Q9.46 12.51 8.47 18.12 Q7.48 12.51 1.87 11.52 Q7.48 10.53 8.47 4.92 Z"/><path d="M15.07 2.12 Q15.49 4.50 17.87 4.92 Q15.49 5.34 15.07 7.71 Q14.66 5.34 12.28 4.92 Q14.66 4.50 15.07 2.12 Z" fill="currentColor"/>';
const s20 = '<path d="M8.47 4.92 Q9.46 10.53 15.07 11.52 Q9.46 12.51 8.47 18.12 Q7.48 12.51 1.87 11.52 Q7.48 10.53 8.47 4.92 Z" fill="currentColor"/><path d="M15.07 2.12 Q15.49 4.50 17.87 4.92 Q15.49 5.34 15.07 7.71 Q14.66 5.34 12.28 4.92 Q14.66 4.50 15.07 2.12 Z" fill="currentColor"/>';
const o16 = '<path d="M6.78 3.93 Q7.57 8.42 12.06 9.21 Q7.57 10.01 6.78 14.50 Q5.98 10.01 1.49 9.21 Q5.98 8.42 6.78 3.93 Z"/><path d="M12.06 1.70 Q12.39 3.60 14.29 3.93 Q12.39 4.27 12.06 6.17 Q11.72 4.27 9.82 3.93 Q11.72 3.60 12.06 1.70 Z" fill="currentColor"/>';
const s16 = '<path d="M6.78 3.93 Q7.57 8.42 12.06 9.21 Q7.57 10.01 6.78 14.50 Q5.98 10.01 1.49 9.21 Q5.98 8.42 6.78 3.93 Z" fill="currentColor"/><path d="M12.06 1.70 Q12.39 3.60 14.29 3.93 Q12.39 4.27 12.06 6.17 Q11.72 4.27 9.82 3.93 Q11.72 3.60 12.06 1.70 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Sparkles (AI). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SparklesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
