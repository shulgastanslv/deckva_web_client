import {
  browserLocalStorage,
  readStorage,
  writeStorage,
} from "@/lib/storage/read";
import { notifyPrefsSchema, type NotifyPrefs } from "@/schemas/storage";
import { LocalStorageKey } from "@/lib/keys";

export type SettingsTab = "profile" | "notifications" | "preferences" | "account";

const NOTIFY_KEY = LocalStorageKey.notifyPrefs;

const NOTIFY_DEFAULTS: NotifyPrefs = {
  product: true,
  community: true,
  email: false,
};

export function readNotifyPrefs(): NotifyPrefs {
  return readStorage(
    browserLocalStorage(),
    NOTIFY_KEY,
    notifyPrefsSchema,
    NOTIFY_DEFAULTS,
  );
}

export function writeNotifyPrefs(prefs: NotifyPrefs) {
  writeStorage(browserLocalStorage(), NOTIFY_KEY, prefs);
}
