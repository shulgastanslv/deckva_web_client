import Link from "next/link";
import { getTranslations } from "next-intl/server";

import Logo from "@/components/logo/logo";
import { Button } from "@/components/ui/button";

export default async function UnavailableWork() {
  const t = await getTranslations();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5 text-center">
      <Logo width={56} height={56} />
      <h1 className="text-2xl font-medium tracking-tight">{t("share.unavailable")}</h1>
      <Button asChild variant="secondary">
        <Link href="/">{t("landing.chrome.home")}</Link>
      </Button>
    </main>
  );
}
