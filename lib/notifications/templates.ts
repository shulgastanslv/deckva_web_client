import type { AppMessages } from "@/lib/messages";

/** Stable ids for inbox rows — add a key here + copy in `messages.*.notify`. */
export type NotifyTemplateId =
  | "projectCreated"
  | "generationDone"
  | "published"
  | "republished"
  | "unpublished"
  | "exported"
  | "copied"
  | "imported"
  | "communityPost"
  | "toolFromLink"
  | "toolSeamless"
  | "toolMockups"
  | "toolSlidesFromText";

export type NotifyVars = {
  projectId?: string;
  title?: string;
  slidesCount?: number;
};

export type RenderedNotification = {
  title: string;
  body: string;
  href: string | null;
};

type TemplateCopy = { title: string; body: string };

function copy(
  catalog: AppMessages,
  id: NotifyTemplateId,
): TemplateCopy {
  const block = catalog.notify[id];
  return {
    title: block.title,
    body: block.body,
  };
}

function fill(template: string, vars: NotifyVars): string {
  return template
    .replaceAll("{title}", vars.title?.trim() || "Untitled")
    .replaceAll(
      "{slidesCount}",
      vars.slidesCount != null ? String(vars.slidesCount) : "",
    );
}

/** Stable inbox link so the community prompt is sent once per user. */
export const COMMUNITY_NOTICE_HREF = "/studio/community?notice=templates";

/** One-shot tips about available studio tools (unique href → created once). */
export const TOOL_NOTICES: ReadonlyArray<{
  id: Extract<
    NotifyTemplateId,
    | "toolFromLink"
    | "toolSeamless"
    | "toolMockups"
    | "toolSlidesFromText"
  >;
  href: string;
}> = [
  { id: "toolFromLink", href: "/studio?notice=tool-from-link" },
  { id: "toolSeamless", href: "/studio?notice=tool-seamless" },
  { id: "toolMockups", href: "/studio?notice=tool-mockups" },
  { id: "toolSlidesFromText", href: "/studio?notice=tool-slides-from-text" },
];

function editorHref(template: NotifyTemplateId, vars: NotifyVars): string | null {
  if (template === "communityPost") return COMMUNITY_NOTICE_HREF;
  const tool = TOOL_NOTICES.find((item) => item.id === template);
  if (tool) return tool.href;
  const id = vars.projectId?.trim();
  return id ? `/studio/editor?project=${id}` : null;
}

/** Resolve title/body/href for a template using the active message catalog. */
export function renderNotification(
  catalog: AppMessages,
  template: NotifyTemplateId,
  vars: NotifyVars = {},
): RenderedNotification {
  const { title, body } = copy(catalog, template);
  return {
    title: fill(title, vars),
    body: fill(body, vars),
    href: editorHref(template, vars),
  };
}
