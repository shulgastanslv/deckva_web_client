import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.84 6.1 L13.9 13.9 L10 17.8 L10 2.2 L13.9 6.1 L5.84 13.9"/>';
const o16 = '<path d="M4.92 4.88 L11.37 11.12 L8.25 14.24 L8.25 1.76 L11.37 4.88 L4.92 11.12"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Bluetooth (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BluetoothIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
