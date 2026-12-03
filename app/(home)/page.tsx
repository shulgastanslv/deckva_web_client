import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { LandingPage } from "@/components/landing/landing-page";
import { SITE_URL } from "@/lib/seo/og";

export default async function Landing() {
  const t = await getTranslations("meta");
  const locale = await getLocale();
  const title = t("titleDefault");
  const description = t("description");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Deckva",
        alternateName: title,
        url: `${SITE_URL}/`,
        description,
        inLanguage: locale,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Deckva",
        url: `${SITE_URL}/`,
        sameAs: [
          "https://www.threads.com/@deckva_by",
          "https://t.me/deckva",
          "https://www.instagram.com/deckva_by",
        ],
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/favicon-192.png`,
          width: 192,
          height: 192,
        },
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: title,
        alternateName: "Deckva",
        applicationCategory: "DesignApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/`,
        inLanguage: locale,
        description,
        image: `${SITE_URL}/presentation.png`,
        publisher: { "@id": `${SITE_URL}/#organization` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "BYN",
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#software`,
        name: title,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/`,
        description,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "BYN",
        },
      },
    ],
  };

  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/landing/examples/1.webp"
        fetchPriority="high"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense fallback={null}>
        <LandingPage />
      </Suspense>
    </>
  );
}
