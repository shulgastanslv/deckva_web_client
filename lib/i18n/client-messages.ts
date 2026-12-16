import type { AbstractIntlMessages } from "next-intl";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Landing HTML only needs these namespaces. The full catalog is ~150KB. */
export function clientMessagesForPath(
  pathname: string | null,
  messages: AbstractIntlMessages,
): AbstractIntlMessages {
  if (!pathname) return messages;
  const path = pathname.split("?")[0] || "/";
  const marketing =
    path === "/" ||
    path === "/terms" ||
    path === "/privacy" ||
    path === "/blog" ||
    path.startsWith("/blog/") ||
    path === "/help" ||
    path === "/contact";
  if (!marketing) return messages;

  const dialogs = messages.dialogs;
  const auth = isRecord(dialogs) ? dialogs.auth : undefined;
  // /terms and /privacy render LegalDocument on the client.
  const legal =
    (path === "/terms" || path === "/privacy") && isRecord(dialogs)
      ? dialogs.legal
      : undefined;

  return {
    common: messages.common ?? {},
    landing: messages.landing ?? {},
    blog: messages.blog ?? {},
    help: messages.help ?? {},
    contact: messages.contact ?? {},
    ...((isRecord(auth) || isRecord(legal))
      ? {
          dialogs: {
            ...(isRecord(auth) ? { auth } : {}),
            ...(isRecord(legal) ? { legal } : {}),
          },
        }
      : {}),
  };
}
