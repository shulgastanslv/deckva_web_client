import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import Logo from "@/components/logo/logo";
import { Button } from "@/components/ui/button";
import { publicWorkPath, sharedPreviewPath, sharedWorkPath } from "@/lib/keys";
import { getSharedWork } from "@/server/shared-work";
import { SharedGallery } from "./shared-gallery";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const work = await getSharedWork(id);
  if (!work) notFound();
  const title = work.title;
  const description = work.description || (await getTranslations("share"))("publicHint");
  const url = sharedWorkPath(id);
  const images = [{ url: sharedPreviewPath(id, 0), alt: title }];
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: false, follow: false },
    openGraph: { type: "website", siteName: "Deckva", title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function SharedWorkPage({ params }: Props) {
  const { id } = await params;
  const [work, t] = await Promise.all([getSharedWork(id), getTranslations()]);
  if (!work) notFound();

  return (
    <main className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Logo width={36} height={36} href="" className="pointer-events-none" />
        </Link>
        <Button asChild>
          <Link href={publicWorkPath(`${work.kind}:${work.id}`)} prefetch={false}>
            {t("share.makeLikeThis")}
          </Link>
        </Button>
      </header>
      <article className="mx-auto flex w-full max-w-[96rem] flex-1 flex-col items-center justify-center px-2 pb-4 sm:px-4">
        <SharedGallery key={id} id={id} count={work.itemCount} title={work.title} />
      </article>
    </main>
  );
}
