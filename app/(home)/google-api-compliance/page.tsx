import type { Metadata } from "next";

import { GoogleApiCompliancePage } from "@/components/legal/google-api-compliance";

export const metadata: Metadata = {
  title: "Google API Services compliance",
  description:
    "How Deckva uses Google APIs and complies with the Google APIs Terms of Service and User Data Policy, including Limited Use and the AI NCII prohibition.",
  alternates: { canonical: "/google-api-compliance" },
};

export default function Page() {
  return <GoogleApiCompliancePage />;
}
