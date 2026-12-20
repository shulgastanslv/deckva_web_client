import Link from "next/link";

import { LegalChrome } from "@/components/legal/legal-chrome";
import { landSerif } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

/**
 * Always-English Google API compliance disclosure.
 * Branding verification crawlers expect these phrases on a public page.
 * Layout matches the privacy document chrome.
 */
export function GoogleApiCompliancePage() {
  return (
    <div className="min-h-dvh bg-[var(--wash-2)] text-foreground dark:bg-background">
      <LegalChrome />
      <article
        lang="en"
        className="mx-auto max-w-[720px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16"
      >
        <h1
          className={cn(
            landSerif,
            "text-[2.25rem] leading-tight tracking-tight sm:text-[2.75rem]",
          )}
        >
          Google API Services compliance
        </h1>
        <p className="mt-3 text-[15px] text-muted-foreground">
          How Deckva uses Google APIs and how we comply with the{" "}
          <a
            href="https://developers.google.com/terms"
            className="underline underline-offset-4"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google APIs Terms of Service
          </a>{" "}
          and the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            className="underline underline-offset-4"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          .
        </p>
        <p className="mt-2 text-[12px] tracking-wide text-muted-foreground uppercase">
          December 17, 2026
        </p>

        <div className="mt-12 space-y-10">
          <section>
            <h2 className="text-[17px] font-semibold tracking-tight">
              Application purpose
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/80">
              <p>
                Deckva is a browser studio for creating, editing, saving, and
                exporting social carousels (for example Instagram and Threads).
                Users describe a topic, edit slides on a canvas, manage brand
                assets in the studio, and download PNG, ZIP, or other export
                formats.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-[17px] font-semibold tracking-tight">
              How Deckva uses Google APIs
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/80">
              <p>
                Google Sign-In (OpenID Connect): account authentication using
                basic profile information (openid, email, profile).
              </p>
              <p>
                Google Drive API (optional, user-initiated): read-only access so
                a signed-in user can browse and import their own image files
                into the studio library.
              </p>
              <p>
                Google Fonts (optional): load typefaces a user selects in the
                editor.
              </p>
              <p>
                Deckva does not use Google APIs to scan unrelated Drive content,
                sell Google user data, serve ads from that data, or act on a
                user&apos;s account without the user&apos;s action.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-[17px] font-semibold tracking-tight">
              Compliance with law, third-party rights, and other Google terms
              (Google APIs Terms §2.b)
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/80">
              <p>
                Deckva complies with all applicable law, regulation, and
                third-party rights (including without limitation laws regarding
                the import or export of data or software, privacy, and local
                laws). Deckva does not use Google APIs to encourage or promote
                illegal activity or violation of third-party rights. Deckva will
                not violate any other terms of service with Google or its
                affiliates.
              </p>
              <p>
                Deckva requires end users to comply with (and does not knowingly
                enable them to violate) applicable law, regulation, and the
                Google APIs Terms of Service (Google APIs Terms §2.a).
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-[17px] font-semibold tracking-tight">
              AI NCII prohibition
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/80">
              <p>
                Deckva does not use Google APIs to create, generate, distribute,
                or process AI-generated non-consensual intimate imagery (AI
                NCII). Users may not use Deckva, or any Google API connection
                inside Deckva, for AI NCII or other intimate deepfake content.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-[17px] font-semibold tracking-tight">
              Limited Use of Google user data
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/80">
              <p>
                Deckva&apos;s use of information received from Google APIs
                adheres to the Google API Services User Data Policy, including
                the Limited Use requirements. Google user data obtained through
                Google APIs is used only to provide or improve user-facing
                features that are prominent in the Deckva interface (sign-in and
                optional Drive import). Deckva does not transfer or sell Google
                user data to third parties such as advertising platforms, data
                brokers, or information resellers; does not use Google user data
                for serving ads (including retargeting or personalized
                advertising); and does not allow humans to read Google user data
                except with the user&apos;s affirmative agreement for specific
                files they choose to import, or as needed for security, abuse
                investigation, or to comply with applicable law.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-[17px] font-semibold tracking-tight">
              Security and access
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/80">
              <p>
                Deckva uses commercially reasonable efforts to protect user
                information collected through Google API Clients, including
                personal data, from unauthorized access or use. Access to Google
                APIs is only through documented means and assigned developer
                credentials. Deckva does not circumvent documented API
                limitations.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-[17px] font-semibold tracking-tight">
              Related policies
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/80">
              <p>
                <Link href="/privacy" className="underline underline-offset-4">
                  Privacy Policy
                </Link>
              </p>
              <p>
                <Link href="/terms" className="underline underline-offset-4">
                  Terms of Service
                </Link>
              </p>
              <p>
                <Link href="/#purpose" className="underline underline-offset-4">
                  Application purpose on the home page
                </Link>
              </p>
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}
