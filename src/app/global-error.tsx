"use client";

import { ErrorView } from "@/shared/ui/components/error-view";
import { SkipLink } from "@/shared/ui/components/skip-link";
import { messages } from "@/shared/ui/messages.nb";
import { pageTitle } from "@/shared/ui/page-title";
import { FONT_VARIABLES } from "./fonts";
import "./globals.css";

// A layout that throws: this replaces it, so it brings its own document, styles
// and fonts. It has the wordmark only, since the app bar may be what failed.
export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="nb" className={FONT_VARIABLES}>
      <body>
        {/* An error page cannot export metadata, so the title and the viewport
            are elements. Without the viewport a phone draws it desktop-wide. */}
        <title>{pageTitle(messages.errorPage.heading)}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <SkipLink />
        <header>
          <div className="flex min-h-appbar-height items-center border-b border-rule bg-ground px-page-x max-640:min-h-appbar-height-mobile max-640:px-page-x-mobile">
            <a
              href="/"
              className="wordmark inline-flex min-h-touch-target items-center text-ink no-underline"
            >
              {messages.siteName}
            </a>
          </div>
        </header>
        <main
          id="hovedinnhold"
          tabIndex={-1}
          className="flex-1 px-page-x pt-page-top pb-page-bottom max-640:px-page-x-mobile max-640:pt-page-top-mobile max-640:pb-page-bottom-mobile"
        >
          <ErrorView retry={retry} />
        </main>
      </body>
    </html>
  );
}
