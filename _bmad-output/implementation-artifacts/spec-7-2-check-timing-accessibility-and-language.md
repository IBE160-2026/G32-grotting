---
title: 'Story 7.2: Check timing, accessibility and language on the finished app'
type: 'chore'
created: '2026-11-30'
status: 'done'
baseline_revision: '11ae4d51a1160d0c11e4cccd38539f57acad2156'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
warnings: ['oversized']
deferred:
  - summary: >-
      The AI notice says the Student is asked once per browser session, which is untrue with accounts on (asked once per account).
    evidence: |-
      messages.nb.ts holds the line from EXPERIENCE.md's AI notice body; with accounts on, acceptance is stored on the Profile. Changing the text changes the notice version, so every earlier consent would be asked again: a product decision.
    location: >-
      src/shared/ui/messages.nb.ts
    severity: medium
  - summary: >-
      The manual phone steps in accounts-manual-checks.md cannot work as written, since compose.yaml publishes the app on 127.0.0.1 only.
    evidence: |-
      compose.yaml ports: "127.0.0.1:3000:3000". The new QA document gives two untried routes. Matters for the README (Story 7.3).
    location: >-
      docs/qa/accounts-manual-checks.md
    severity: medium
  - summary: >-
      Some strings and the Feil and Sjekk strips differ from EXPERIENCE.md and DESIGN.md, and the new error-page strings and singular plot caption are not in EXPERIENCE.md.
    evidence: |-
      Listed under «Noticed, not changed» in docs/qa/timing-accessibility-language.md; for Story 7.5.
    location: >-
      src/shared/ui/messages.nb.ts
    severity: low
---

<intent-contract>

## Intent

**Problem:** The PRD's claims about speed, accessibility and language (NFR-1 to NFR-4, SM-7, SM-8, PRD §9.3, UX-DR47) are not backed by records on the finished app, and the checks may find faults that need fixing.

**Approach:** Run every check a machine can run (timed score, axe per screen at two widths, contrast from the design values, a reading of all interface text, a keyboard path in a browser), fix the faults found, each with a test that failed first, and write `docs/qa/timing-accessibility-language.md` with Claude's dated results and empty rows with steps for what only Helene can do.

## Boundaries & Constraints

**Always:**
- A result Claude records names the date, tester «Claude», exactly what was run and what it does not cover. A row needing a person (live timed run, keyboard walk by hand, real phone, screen reader, human reading of the text) stays empty. An automated check gets its own row and never fills a manual one.
- Every fix has a test that fails before it and passes after; the failing run is reported.
- The app runs for checks only as the Playwright server: `next build`/`next start` on the host with `E2E=1`, `TEST_MODE=true`, `DATABASE_URL=pglite://memory`.
- Interface strings live in `src/shared/ui/messages.nb.ts` (AD-7); DESIGN.md and EXPERIENCE.md decide what is right.
- If `application-form.tsx` needs more than a few changed lines, split it first with unchanged behaviour.

**Never:** No live AI request, no reading of `.env` or `.data/`, no `scripts/setup.ts`, `docker compose up` or Hosted change. No change to prompts, `PROMPT_VERSION`, `data/fixtures/**`, Answer keys, integrity checks, encryption, session expiry or the `studentId` rule. No new package, no `package.json` change. No skipped, deleted or weakened test. No edit of results already in `docs/qa/`. No feature or redesign beyond what the AC or a found fault requires.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Timed score | 4 Fixtures, 5 runs each, accounts on, Test mode | click on «Analyser og skriv utkast» to score sentence visible, each run written down; pass if every run is 2 000 ms or less | a run over the limit is recorded as fail, not re-rolled |
| AI sections within 60 s | needs live AI | row stays empty | Test mode times are not recorded as AI times |
| axe | every screen in the AC, 1280×800 and 360×800 | 0 serious or critical | a finding is fixed or recorded as fail |
| Contrast | tokens in `globals.css` | text pairs at least 4.5:1, non-text pairs at least 3:1 | decorative and disabled pairs listed as exempt with reason |
| Render or server error on a page | a component throws | bokmål error text with a way on, `lang="nb"` | no English default page, no error details shown |
| Client navigation by keyboard | Enter on a nav or in-page route link | next Tab reaches the skip link (EXPERIENCE.md, Focus order) | defined focus moves (result `h1`, errors, dialogs, «Bruk eksempelet») unchanged |

</intent-contract>

## Code Map

- `playwright.config.ts` -- the servers; 3107 is accounts on in Test mode (made-up `ENCRYPTION_KEY`), 3101 Hosted with `/tilgang` (accounts off), 3108 Hosted with accounts (Tilgangskode on Registrer deg), 3100 accounts off.
- `e2e/support/application.ts` -- `seriousFindings` (WCAG 2.0-2.2 A/AA tags), `WIDE`, `PHONE`, `NARROW`, Example helpers, `openForm`.
- `e2e/account-journey.spec.ts` -- already runs axe at both widths on Hjem logged out, Registrer deg, Logg inn, Profil empty/saved, Søknad form and result, Historikk empty/with entry, Saved Application, Konto, expiry warning; has a `settled` helper for transitions.
- `e2e/access.spec.ts`, `shell.spec.ts`, `home.spec.ts`, `accounts-screens.spec.ts`, `application-*.spec.ts`, `gaps.spec.ts`, `letter*.spec.ts`, `ai-notice.spec.ts`, `profile.spec.ts`, `soknad-profile.spec.ts`, `applications-*.spec.ts` -- other axe and 320/360 px coverage; read before adding (Tilgangskode, Ikke funnet, Hjem logged in).
- `src/app/globals.css` (`@theme`) -- the design values. `test/design-tokens.test.ts` -- how it is parsed. DESIGN.md «Measured contrast» lists the pairs (that file is not in the Docker image; do not read it in a test).
- `src/shared/ui/messages.nb.ts` -- every interface string. Hardcoded strings may exist in `src/app/**` and `src/modules/*/ui/**`.
- `src/app/layout.tsx` -- `lang="nb"`, skip link, `<main id="hovedinnhold" tabIndex={-1}>`, live regions; a client component for focus on navigation would be mounted here. `src/app/not-found.tsx`, `src/shared/ui/components/link.tsx`, `src/shared/ui/page-title.ts` -- pattern for a page and links. No `error.tsx` or `global-error.tsx` exists.
- `src/shared/ui/components/password-toggle.tsx` -- «Vis»/«Skjul» with `aria-pressed` (UX-DR10); read only.
- `src/modules/application/ui/application-form.tsx` (714 lines) -- restores from `sessionStorage` after mount (line ~200); `headingFocus` moves focus to the `h1`. `src/modules/match/ui/pulse-plot.tsx` -- first render full, then compact. Both read only unless a check finds a fault.
- `docs/qa/accounts-manual-checks.md` -- style of manual rows; read only, as are the other `docs/qa/` files.
- `_bmad-output/implementation-artifacts/sprint-status.yaml` -- `7-2-...`; `deferred-work.md` lines 28-45 and 92-94 -- items naming Story 7.2.

## Tasks & Acceptance

**Execution:**
- `e2e/accessibility.spec.ts` -- new: for each screen or state in the AC that no existing test scans at both 1280 and 360 px, add the scan (serious and critical, `lang="nb"`, no sideways scroll at 360 and 320). Do not repeat what is covered; build the screen-by-screen table naming the test that covers each cell.
- `test/contrast.test.ts` -- new: WCAG relative luminance on the tokens read from `globals.css`; every text pair and non-text pair the interface uses (control boundaries, focus ring, indicators, radio and selected tone, progress trace, plot lines and markers, flag underline, error borders, scrollbar). Check in the components and in a browser that controls are bounded by the tokens the table assumes.
- Language -- read every string in `messages.nb.ts` and elsewhere, and the rendered text, accessible names, placeholders and titles of every screen with `example-nordic-digital`, against EXPERIENCE.md «Voice and Tone» and bokmål; fix faults.
- `src/app/error.tsx`, `src/app/global-error.tsx`, `messages.nb.ts`, a test -- branded bokmål error pages instead of Next's English default (deferred from 1.5, a language fault).
- Focus after client navigation (UX-DR20) -- measure it in a browser; if the next Tab does not reach the skip link, add the smallest fix with an e2e test that fails first.
- `e2e/uj1-keyboard.spec.ts` -- new: UJ-1 with keyboard only on 3107 at 1280 px (register, upload on Profil through the file chooser, «Lagre», navigate, fill, Tone with arrows, submit, «Se gapanalysen», «Kopier», «Last ned (.docx)»), asserting where focus is. An addition, not the manual walk.
- `scripts/time-score.ts` -- new: against a running Test-mode server with accounts on (base URL argument), five runs per Fixture, prints each time; refuses a server that is not in Test mode before submitting anything.
- `docs/qa/timing-accessibility-language.md` -- new: timing (Claude's code-only rows with machine, «not the local Docker app»; empty live rows for 5 runs per Fixture for score and AI sections, with steps), axe table per screen, contrast, language (with the accepted limit that quoted ad and CV lines carry no language tag), keyboard, real phone (upload, «Kopier», .docx, watch for the pulse-plot jump) and screen reader (including «Vis»/«Skjul») steps with empty rows.
- `_bmad-output/implementation-artifacts/sprint-status.yaml` -- `7-2-...: review`.

**Acceptance Criteria:**
- Given the QA document, when it is read, then every cell that needs a person or a live request is empty or «ikke kjørt», and every filled cell says Claude, the date, what was run and what it does not cover.
- Given each screen in Story 7.2's list, when the table is read, then both widths name a test that runs axe on it.
- Given a fault found by a check, when the fix is reverted, then its test fails.
- Given the merge, when `sprint-status.yaml` is read, then Story 7.2 is `review` and `epic-7` stays `in-progress`.

## Spec Change Log

## Review Triage Log

### 2026-11-30 — Review pass
- verdicts: 44 findings — high 0, medium 9, low 27, false 8, maybe-false 0
- findings:
  - `[low]` `[patch]` Blind: NFR-2 shown with nothing left although parts (44 px targets, aria-live, colour alone, alternatives) are unrecorded — table «What else NFR-2 and NFR-3 ask» added, naming covering tests or «not checked».
  - `[low]` `[patch]` Blind: PRD §9.3 coverage overclaimed (wrong-input tour, Hosted UJ-1, NFR-3) — marked as not part of this story; NFR-3 rows added.
  - `[medium]` `[patch]` Blind: border check only at 1280 px and `seen` unasserted — now also 360 px and with the menu open, with a count asserted; the count then showed the saved Application was checked while still loading, fixed by waiting for its content.
  - `[low]` `[patch]` Blind: following a link to the current page does not move focus — limit written in the QA document; a click listener for it is not added.
  - `[medium]` `[patch]` Blind: error pages (no focus or announcement, stale title, viewport, global retry untested, strings not in UX) — viewport meta added with a test, retry test added, the rest written as limits or under «Noticed».
  - `[low]` `[patch]` Blind: contrast tests that prove nothing and silently skipped token formats — every declaration must parse; constant-only lines removed. The hard-coded plate alpha and unpinned table ratios stay (dated evidence).
  - `[low]` `[patch]` Blind: voice rules skip function-built messages — comment and QA document now say fixed strings only.
  - `[low]` `[patch]` Blind: keyboard walk did not assert the stops before the Letter — ring and accessible name asserted at each.
  - `[low]` `[patch]` Blind: timing script robustness — header warns that it writes accounts to the server given. The catch-all, the uncaught phase-2 wait and the commit line stay: a developer tool that fails loudly.
  - `[low]` `[patch]` Blind: live-run table cannot show what was tested — run conditions and per-Fixture verdict tables added.
  - `[low]` `[patch]` Blind: phone instructions omit risks and steps — port, firewall, published test password, open registration and clipboard route written. accounts-manual-checks.md is not edited (recorded evidence; deferred).
  - `[low]` `[patch]` Blind: deferred items still read as open — «Story 7.2:» notes appended; the AI notice line deferred.
  - `[medium]` `[patch]` Edge: global-error had no viewport meta — confirmed in the browser (0), added, asserted.
  - `[low]` `[reject]` Edge: same-path link keeps focus — rare, needs a new click listener; limit written.
  - `[low]` `[reject]` Edge: error view neither focuses nor announces — error pages are rare, no UX rule asks it, and the fix adds an effect; limit written.
  - `[low]` `[reject]` Edge: failed phase 2 aborts the timing script — developer tool, fails loudly, a rerun costs nothing.
  - `[medium]` `[patch]` Edge: a code-only run still passed — `verdict()` fails it.
  - `[low]` `[reject]` Edge: no Fixtures prints Pass — the Fixtures are committed; a guard for a deleted folder is not worth it.
  - `[low]` `[patch]` Edge: a token in another format escapes — same parse assertion as above.
  - `[medium]` `[patch]` Verification: global «Prøv igjen» never pressed — test added.
  - `[medium]` `[patch]` Verification: retry test could not tell `retry` from `reset` — waits for the refresh request; seen to fail with `reset`.
  - `[medium]` `[patch]` Verification: «first page left alone» untested — test added; seen to fail without the early return.
  - `[medium]` `[patch]` Verification: the per-Fixture verdict untested — `verdict()` exported with four tests.
  - `[low]` `[patch]` Verification: voice-rule test skips functions — as above.
  - `[false]` `[reject]` Intent: AI sections not measured — they need a live run; the rows are open and the story is `review`.
  - `[false]` `[reject]` Intent: the clock stops on the score only — `result-view.tsx` renders the score block and both keyword lists from the same response.
  - `[low]` `[reject]` Intent: the script cannot time live runs — by design, it never sends a live request.
  - `[low]` `[reject]` Intent: the measurement itself is untested — would need a built server in a unit test.
  - `[false]` `[reject]` Intent: the axe table relies on existing specs — it names the test per screen, which is what the story asks.
  - `[false]` `[reject]` Intent: contrast is computed over a listed set — computing from the design values is the chosen tool; browser checks sit beside it.
  - `[low]` `[patch]` Intent: border check looks at the top border colour only and skips some controls — the QA text now says what it checks.
  - `[low]` `[patch]` Intent: Hosted Registrer deg missing from the axe table — the existing test is named.
  - `[false]` `[reject]` Intent: a script is not the keyboard walk — the document says so and the manual row is empty.
  - `[low]` `[patch]` Intent: walk skips correcting the CV text and the AI notice — correction added to the walk and the hand steps; the notice limit was already written.
  - `[low]` `[patch]` Intent: phone setup untried, no clipboard over http — written; «Kopier» counts only on the USB route.
  - `[false]` `[reject]` Intent: not all text was seen on screen — all of it was read in `messages.nb.ts`; unseen states are listed and the human reading is open.
  - `[low]` `[patch]` Intent: messages test covers fixed strings only — as above.
  - `[medium]` `[defer]` Intent: noticed findings, among them the untrue AI notice line — deferred (see frontmatter).
  - `[low]` `[reject]` Intent: error pages tested with browser failures only — a server-thrown error needs a throwing route; the limit is written.
  - `[low]` `[reject]` Intent: focus moves on pathname change only — as the edge row above.
  - `[false]` `[reject]` Intent: refactors exist only for global-error — no bad outcome.
  - `[low]` `[patch]` Intent: deferred-work.md not updated — notes appended.
  - `[false]` `[reject]` Intent: `review` could read as ready — the document and this spec say what is open.
  - `[low]` `[patch]` Intent: touch targets, wrong-input tour, Hosted UJ-1 not addressed — written as not checked or not part of the story.

## Design Notes

Choices (the simplest reading that keeps the AC text):
- «Score within 2 s» is measured with accounts on (the delivered default) and the saved Keyword list, from the click to the score sentence in the DOM, on the developer machine against the Playwright server. It is not the Docker app and not a live run.
- «A contrast tool» is the ratio computed from the design values in a test, plus axe's text-contrast rule on the rendered pages.
- «Every screen»: Tilgangskode is still in use (Hosted with accounts off), so it is included.
- «Vis»/«Skjul» with `aria-pressed` stays: the deferred item decides it by listening with a screen reader, which is Helene's.
- Text typed before the `sessionStorage` restore and the pulse plot's swap after mount stay: no AC check judges them as faults; the plot goes into the phone row.

No personal data, session or storage code changes. If a fix turns out to touch them, answer in this section first: what is encrypted, what is plain in the database, what is in logs and browser storage, what Back shows after logout, and whether the PRD wording matches the architecture.

## Verification

**Process limits for the implementer:** do not commit, push, switch branches or discard any change (never `git checkout -- .`, `reset --hard`, `clean`, `stash`, `add -A` or `add .`); do not run `sesjonslogg` and do not write or edit anything in `.logs/` (the caller does that, whatever `CLAUDE.md` says); do not run Docker or the full `npm test` (the caller runs them after review); targeted Playwright and Vitest runs are part of this work, run in the foreground and finished before you report. Do not start or stop Docker containers. Report every existing test you changed and why, every file deleted or moved, each fault found with its fix and the failing run, and each choice made where this spec leaves room. The timing rows in the QA document are produced by `scripts/time-score.ts` against a freshly started server; name the commit state they were run on.

**Commands:**
- `npx vitest run test/contrast.test.ts` plus any new unit test -- expected: pass
- `npm run typecheck` and `npx biome check` -- expected: no error
- `npx playwright test e2e/accessibility.spec.ts e2e/uj1-keyboard.spec.ts` plus any spec touched by a fix -- expected: pass
- `npm test` -- run after the review layers; expected: pass

**Manual checks (Helene, stay open):** five timed live runs per Fixture, UJ-1 keyboard only, UJ-1 on a real phone, screen reader.

## Auto Run Result

Status: done (this spec's scope). Story 7.2 itself stays `review` in `sprint-status.yaml`.

**Implemented:** the machine part of the four checks, recorded in `docs/qa/timing-accessibility-language.md` with empty rows for the rest. Four faults found and fixed: Next's English error page (now `error.tsx` and `global-error.tsx` in bokmål); focus not reaching the skip link after client navigation (`focus-top.tsx`); «1000» without thousands separator; «Viser de 1 av … avsnittene».

**Files changed**
- `src/app/error.tsx`, `global-error.tsx`, `shared/ui/components/error-view.tsx` -- bokmål error pages.
- `src/app/fonts.ts`, `shared/ui/components/skip-link.tsx` -- moved out of `layout.tsx` so `global-error.tsx` can use them; `link.tsx` exports its standalone classes.
- `src/shared/ui/components/focus-top.tsx`, `src/app/layout.tsx` -- focus to the top after client navigation.
- `src/shared/ui/messages.nb.ts` -- error strings and the two wording fixes; `messages.test.ts` new.
- `e2e/accessibility.spec.ts`, `error-pages.spec.ts`, `uj1-keyboard.spec.ts` -- new; `e2e/shell.spec.ts` -- focus tests added, no existing test changed.
- `test/contrast.test.ts`, `scripts/time-score.ts`, `scripts/time-score.test.ts` -- new.
- `docs/qa/timing-accessibility-language.md` -- new. `deferred-work.md` -- notes on four entries. `sprint-status.yaml` -- 7.2 `review`.

**Remaining for the product owner** (rows in the QA document)
- Five timed live runs per Fixture (score and AI sections), section 1.2.
- A person's reading of the interface text, section 4.
- UJ-1 by hand with the keyboard only, section 5.
- UJ-1 on a real phone, section 6.
- Screen reader, section 7, including «Vis»/«Skjul».

**Review findings:** 44 -- high 0, medium 9, low 27, false 8. Patched and rejected entries with reasons are in the triage log; three items deferred (frontmatter). Patched at entry level: medium -- viewport meta, border check, retry tests, first-page focus test, timing verdict; low -- document, comment and test wording.

**Follow-up review recommended:** true. Several medium entries were patched. Unverified: the patches and the two test-stability fixes made after review were read by no independent reviewer, and no error thrown on the server has been shown to reach the new error pages.

**Verification (2026-11-30)**
- `npm test`, after the review patches: first run 411 of 412 Playwright tests (the new border check ran on the saved Application while it loaded; fixed by waiting for the content). Second run: exit 0; Biome 478 files, `tsc`, Vitest 166 files with 1967 passed and 2 expected failures, Playwright 412 passed.
- The four changed specs repeated five times: first round 174 of 175 (a file chooser event lost in the keyboard walk; the listener is now registered earlier, same assertions), then 12 of 12 for the walk and 175 of 175 for all four.
- Fault tests seen failing before their fix: error pages (3), focus (4), thousands separator (1), caption (2). Not seen failing: the global «Prøv igjen» test, the 360 px border check, the stops added to the keyboard walk.
- Timed score, `scripts/time-score.ts` against a freshly started server on commit `0bc83bd`: 20 counted runs, 94 to 145 ms, all pass (Test mode on the host).
- Docker test not run: no path that requires it was touched; `ci` runs it on the pull request.

**Residual risks:** Chromium only; 44 px touch targets not checked; the phone routes are untried; the focus move may make a screen reader read the whole page (screen-reader row).
