import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 8.4 L2 11.6 M5 5.2 L5 14.8 M8 2.26 L8 17.73 M12 6.8 L12 13.2 M15 4.4 L15 15.6 M18 8.4 L18 11.6"/>';
const o16 = '<path d="M1.75 6.72 L1.75 9.28 M4.25 4.16 L4.25 11.84 M6.75 1.81 L6.75 14.18 M9.25 5.44 L9.25 10.56 M11.75 3.52 L11.75 12.48 M14.25 6.72 L14.25 9.28"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Audio waveform (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AudioWaveformIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
