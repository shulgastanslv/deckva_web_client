import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.1 6.1 L12.42 12.42 C13.24 13.24 13.24 14.55 12.42 15.37 L11.75 16.04 C11.10 16.69 10 16.23 10 15.31 L10 4.68 C10 3.76 11.10 3.30 11.75 3.95 L12.42 4.62 C13.24 5.44 13.24 6.75 12.42 7.57 L6.1 13.9 M1.94 10 L3.76 10 M16.24 10 L18.06 10"/>';
const o16 = '<path d="M5.13 5.13 L10.19 10.19 C10.84 10.84 10.84 11.89 10.19 12.54 L9.65 13.08 C9.13 13.60 8.25 13.23 8.25 12.50 L8.25 3.99 C8.25 3.26 9.13 2.89 9.65 3.41 L10.19 3.95 C10.84 4.60 10.84 5.65 10.19 6.30 L5.13 11.37 M1.80 8.25 L3.25 8.25 M13.24 8.25 L14.69 8.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Bluetooth connected (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BluetoothConnectedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
