import { getLocale, getTranslations } from "next-intl/server";

import { DocsArticle } from "@/components/docs/docs-article";
import { DocsShell } from "@/components/docs/docs-shell";
import { docsNavFromPages } from "@/lib/docs/nav";
import { DOC_PAGES, getDocCopy, getDocPage } from "@/lib/docs/pages";
import type { DocSlug } from "@/lib/docs/types";
import { isAppLocale, type AppLocale } from "@/lib/i18n/config";

export async function DocsPageView({ slug }: { slug: DocSlug }) {
  const localeRaw = await getLocale();
  const locale: AppLocale = isAppLocale(localeRaw) ? localeRaw : "ru";
  const t = await getTranslations("docs");
  const page = getDocPage(slug);
  if (!page) return null;
  const copy = getDocCopy(page, locale);
  const nav = docsNavFromPages(
    DOC_PAGES.map((item) => ({
      slug: item.slug,
      title: getDocCopy(item, locale).title,
    })),
  );
  const toc = copy.blocks
    .filter((block) => block.type === "h2")
    .map((block) => ({ id: block.id, text: block.text }));

  return (
    <DocsShell nav={nav} toc={toc}>
      <DocsArticle
        slug={slug}
        title={copy.title}
        description={copy.description}
        blocks={copy.blocks}
        noteLabel={t("note")}
      />
    </DocsShell>
  );
}
