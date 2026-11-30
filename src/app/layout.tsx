import type { Metadata } from "next";
import { connection } from "next/server";
import { countApplications } from "@/modules/application";
import { getPageSession } from "@/modules/identity";
import { SessionWatch } from "@/modules/identity/ui";
import { getConfig } from "@/shared/server/config";
import { getDb } from "@/shared/server/db";
import { log } from "@/shared/server/log";
import { toRunMode } from "@/shared/server/run-mode";
import { LIVE_REGION_IDS } from "@/shared/ui/announce";
import { AppBar } from "@/shared/ui/components/app-bar";
import { Banner } from "@/shared/ui/components/banner";
import { FocusTopOnNavigation } from "@/shared/ui/components/focus-top";
import type { AccountNav } from "@/shared/ui/components/nav-items";
import { SkipLink } from "@/shared/ui/components/skip-link";
import { messages } from "@/shared/ui/messages.nb";
import { QueryProvider } from "@/shared/ui/query-provider";
import { RunModeProvider } from "@/shared/ui/run-mode";
import { FONT_VARIABLES } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: messages.siteName };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Read the run mode per request, never at build time (AD-4).
  await connection();
  const config = getConfig();
  const runMode = toRunMode(config);
  // With accounts on, the app bar shows the logged-out or the logged-in set
  // (UX-DR5). The lookup is shared with the page that asks for it.
  const session = config.features.accounts ? await getPageSession() : null;
  const account: AccountNav = !config.features.accounts
    ? "off"
    : session === null
      ? "out"
      : "in";

  // Historikk shows how many entries the Student has (Story 6.8). A count that
  // cannot be read costs the app bar its number, not the page.
  let historyCount: number | undefined;
  if (session !== null) {
    try {
      historyCount = await countApplications(session.studentId, await getDb());
    } catch (error) {
      log({
        kind: "error",
        code: "UNEXPECTED",
        errorName: error instanceof Error ? error.name : "Error",
        route: "layout",
      });
    }
  }

  return (
    <html lang="nb" className={FONT_VARIABLES}>
      <body>
        {/* Ahead of the page, so a focus move of the page's own wins. */}
        <FocusTopOnNavigation />
        <RunModeProvider value={runMode}>
          <SkipLink />
          {/* One client for the app bar and the page: the count by Historikk
              and the list share a cache. */}
          <QueryProvider>
            <header>
              <AppBar account={account} historyCount={historyCount} />
              <Banner />
            </header>
            <main
              id="hovedinnhold"
              tabIndex={-1}
              className="flex-1 px-page-x pt-page-top pb-page-bottom max-640:px-page-x-mobile max-640:pt-page-top-mobile max-640:pb-page-bottom-mobile"
            >
              {children}
              {session === null ? null : (
                // The expiry warning and the keep-alive (Story 6.5); a
                // logged-in Student only, so never with accounts off.
                <SessionWatch
                  expiresAt={session.expiresAt.toISOString()}
                  serverNow={Date.now()}
                />
              )}
            </main>
          </QueryProvider>
        </RunModeProvider>
        <div
          id={LIVE_REGION_IDS.phase}
          role="status"
          aria-live="polite"
          className="sr-only"
        />
        <div
          id={LIVE_REGION_IDS.action}
          role="status"
          aria-live="polite"
          className="sr-only"
        />
      </body>
    </html>
  );
}
