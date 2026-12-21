import type { AppLocale } from "@/lib/i18n/config";

export const DOC_SLUGS = [
  "overview",
  "studio",
  "canvas",
  "frames",
  "tools",
  "selection",
  "text",
  "media",
  "layers",
  "navigation",
  "chat",
  "export",
  "shortcuts",
  "mcp",
] as const;

export type DocSlug = (typeof DOC_SLUGS)[number];

export type DocGroupId = "start" | "canvas" | "work";

export type DocBlock =
  | { type: "p"; text: string }
  | { type: "h2"; id: string; text: string }
  | { type: "ul"; items: string[] }
  | { type: "note"; text: string }
  | { type: "table"; headers: [string, string]; rows: [string, string][] }
  | { type: "pre"; text: string };

export type DocLocaleCopy = {
  title: string;
  description: string;
  blocks: DocBlock[];
};

export type DocPage = {
  slug: DocSlug;
  group: DocGroupId;
  copy: Record<AppLocale, DocLocaleCopy>;
};

export const DOC_GROUPS: Array<{
  id: DocGroupId;
  slugs: DocSlug[];
}> = [
  { id: "start", slugs: ["overview", "studio"] },
  {
    id: "canvas",
    slugs: [
      "canvas",
      "frames",
      "tools",
      "selection",
      "text",
      "media",
      "layers",
      "navigation",
    ],
  },
  { id: "work", slugs: ["chat", "export", "shortcuts", "mcp"] },
];
