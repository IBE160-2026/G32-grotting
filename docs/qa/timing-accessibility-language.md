# Timing, accessibility and language on the finished app (Story 7.2)

Covers NFR-1 to NFR-4, SM-7, SM-8, PRD §9.3 and UX-DR47.

**How to read this.** A row with Tester «Claude» is something a machine did: it says the date, what was run and what it does not cover. A row that needs a person or a live AI request has an empty Date and Tester and the Result «ikke kjørt». It is open, not passed. An automated row never stands in for a manual one.

**State of the code for Claude's rows:** commit `0bc83bd`, the Story 7.2 commit that holds the code and tests of its pull request. All rows are from 2026-11-30, on the developer machine (Windows 11). Nothing here was run on the local Docker app, on Hosted or with a live AI request.

## Summary

| Check | What a machine did (Claude, 2026-11-30) | What is left for Helene |
| --- | --- | --- |
| Score within 2 s (NFR-4) | Pass in Test mode, [1.1](#11-the-score-in-test-mode-claude) | Live runs, [1.2](#12-live-runs-helene): ikke kjørt |
| AI sections within 60 s (NFR-4) | Not measured | Live runs, [1.2](#12-live-runs-helene): ikke kjørt |
| axe, every screen (NFR-2) | 0 serious or critical, [2](#2-axe-on-every-screen) | None |
| Contrast, text and non-text (NFR-2) | Pass, [3](#3-contrast) | None |
| Language (NFR-1) | Three faults fixed, [4](#4-language) | Reading by a person: ikke kjørt |
| UJ-1 with the keyboard only | Automated path passes after one fix, [5](#5-keyboard) | The walk by hand: ikke kjørt |
| UJ-1 on a real phone | Not possible for a machine | [6](#6-real-phone-helene): ikke kjørt |
| Screen reader | Not possible for a machine | [7](#7-screen-reader-helene): ikke kjørt |

## 1. Timing (NFR-4, SM-7)

### 1.1 The score in Test mode (Claude)

**Date and tester:** 2026-11-30, Claude.

**What was run:** `next build`, then a freshly started `next start -p 3107` on the host, set up as the Playwright server (`E2E=1`, `TEST_MODE=true`, `APP_ENV=local`, `DATABASE_URL=pglite://memory`, the made-up `ENCRYPTION_KEY` of `playwright.config.ts`, accounts on by default), and `npx tsx scripts/time-score.ts http://localhost:3107`. The time is measured in the page, from the click on «Analyser og skriv utkast» to the score sentence being visible in the document. Each submission is a new tab, so a new Application. The first submission of each ad asks for the Keyword list and saves it; NFR-4's 2 s are for a saved list, so it is shown but not counted. The server log shows four Keyword requests, one per Fixture, all answered from Cached responses. A counted run on the code-only list fails a Fixture. The table is one run of the script, at 2026-11-30T18:29Z, on commit `0bc83bd` with a clean tree.

**Machine:** AMD Ryzen 7 5800U, 16 threads, 14 GB, Windows 11 (10.0.26300), Node 26.7.0, Chromium 158. **Not the local Docker app.**

| Fixture | First submission, not counted | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | Score shown | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| example-nordic-digital | 175 ms | 143 ms | 145 ms | 139 ms | 143 ms | 142 ms | 63 % samsvar – 12 av 19 nøkkelord | pass |
| held-out-regnskap-kvale | 222 ms | 143 ms | 141 ms | 145 ms | 143 ms | 145 ms | 40 % samsvar – 8 av 20 nøkkelord | pass |
| nursing-sarvurdering | 195 ms | 130 ms | 130 ms | 145 ms | 141 ms | 136 ms | 41 % samsvar – 7 av 17 nøkkelord | pass |
| two-column-fjord-analytics | 151 ms | 98 ms | 98 ms | 96 ms | 98 ms | 94 ms | 82 % samsvar – 9 av 11 nøkkelord | pass |

**Does not cover:** the Docker app and its Postgres, a live run, a new ad in a live run (it waits for the Keyword request, FR-5b), another machine or browser, a network between browser and app. The times of the AI sections are not written down: Test mode answers them from files, so they say nothing about the 60 s.

### 1.2 Live runs (Helene)

NFR-4 and SM-7: per Fixture, the score within 2 s in **every** one of 5 runs, and the AI sections within 60 s in **at least 4 of 5**.

Steps:

1. Put `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY` in `.env` (README, «Live AI»), run `docker compose up --build` and open <http://localhost:3000>. The «Testmodus» banner must be gone.
2. **Daily cap:** an account has 30 AI requests a day. One Fixture takes up to 13 (3 for the first submission, then 2 per counted run), so use one account for at most two Fixtures: the test user for two, and a new account for the other two.
3. For a Fixture in `data/fixtures/`: save the text of `cv.txt` on Profil. On Søknad, fill in the title and employer from `meta.json` and paste `ad.txt`. Submit once and accept the AI notice if it is shown. This submission saves the Keyword list and is **not counted**.
4. For each of 5 counted runs, open a **new tab** on Søknad, fill in the same three fields and press «Analyser og skriv utkast».
5. Time from the press to (a) the score sentence and (b) both «Gapanalyse» and «Søknadsbrev» filled in. A screen recording, or the Network tab of the browser's developer tools, is more exact than a stopwatch. A section that fails or shows the failure text counts as over 60 s.
6. Write every run down, a slow one too. Do not replace a run.
7. Fill in the conditions before the first run, and the verdict per Fixture after the last.

Run conditions:

| Date | Tester | Commit | AI provider and model | Machine | Which app (local Docker or other) |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

Verdict per Fixture:

| Fixture | Score within 2 s in every run | AI sections within 60 s in at least 4 of 5 | Date | Tester | Result |
| --- | --- | --- | --- | --- | --- |
| example-nordic-digital | | | | | ikke kjørt |
| held-out-regnskap-kvale | | | | | ikke kjørt |
| nursing-sarvurdering | | | | | ikke kjørt |
| two-column-fjord-analytics | | | | | ikke kjørt |

Every run:

| Fixture | Run | Date | Tester | Score (s) | AI sections (s) | Result |
| --- | --- | --- | --- | --- | --- | --- |
| example-nordic-digital | 1 | | | | | ikke kjørt |
| example-nordic-digital | 2 | | | | | ikke kjørt |
| example-nordic-digital | 3 | | | | | ikke kjørt |
| example-nordic-digital | 4 | | | | | ikke kjørt |
| example-nordic-digital | 5 | | | | | ikke kjørt |
| held-out-regnskap-kvale | 1 | | | | | ikke kjørt |
| held-out-regnskap-kvale | 2 | | | | | ikke kjørt |
| held-out-regnskap-kvale | 3 | | | | | ikke kjørt |
| held-out-regnskap-kvale | 4 | | | | | ikke kjørt |
| held-out-regnskap-kvale | 5 | | | | | ikke kjørt |
| nursing-sarvurdering | 1 | | | | | ikke kjørt |
| nursing-sarvurdering | 2 | | | | | ikke kjørt |
| nursing-sarvurdering | 3 | | | | | ikke kjørt |
| nursing-sarvurdering | 4 | | | | | ikke kjørt |
| nursing-sarvurdering | 5 | | | | | ikke kjørt |
| two-column-fjord-analytics | 1 | | | | | ikke kjørt |
| two-column-fjord-analytics | 2 | | | | | ikke kjørt |
| two-column-fjord-analytics | 3 | | | | | ikke kjørt |
| two-column-fjord-analytics | 4 | | | | | ikke kjørt |
| two-column-fjord-analytics | 5 | | | | | ikke kjørt |

## 2. axe on every screen

**Date and tester:** 2026-11-30, Claude. **What was run:** `npm test` on the host after the review of this story, which runs every spec file in `e2e/` with Playwright (412 tests passed). The axe scans use the WCAG 2.0, 2.1 and 2.2 A and AA rules and fail on any serious or critical finding. 1280 px means 1280×800 and 360 px means 360×800.

«Journey» is `e2e/account-journey.spec.ts`, «registration, Profil, Søknad with the Profile CV, …», which runs once under «at 1280 px» and once under «at 360 px».

| Screen | Test at 1280 px | Test at 360 px | Serious or critical |
| --- | --- | --- | --- |
| Hjem, logged out | Journey; `shell` «Hjem has no serious findings at 1280 px» | Journey; `shell` «… at 360 px» | 0 |
| Hjem, logged in | `accessibility` «Hjem, logged in, passes axe at 1280 px» | `accessibility` «… at 360 px» | 0 |
| Registrer deg | Journey; `accounts-screens` «Registrer deg at 1280 px, empty and with errors» and «the Hosted Registrer deg screen at 1280 px and 360 px» | Journey; `accounts-screens` «… at 360 px …» and the same Hosted test | 0 |
| Logg inn | Journey; `accounts-screens` «Logg inn at 1280 px, …» | Journey; `accounts-screens` «Logg inn at 360 px, …» | 0 |
| Profil | Journey; `profile` «empty, filled and scanned at 1280 px» | Journey; `profile` «… at 360 px» | 0 |
| Søknad, form | Journey; `soknad-profile` «passes axe at 1280 px and 360 px, the disclosure closed and open» | the same two | 0 |
| Søknad with results | Journey; `application-result` «… on the result at 1280 px» (accounts off) | Journey; `application-result` «… at 360 px» | 0 |
| Historikk | Journey; `applications-history` «two Applications: the summary, a table at laptop width, …» | Journey; `applications-history` «at 360 px the register is a list …» | 0 |
| Saved Application | Journey; `applications-reopen` «opens from a Historikk row …» | the same two | 0 |
| Konto | Journey; `account` «passes axe at 1280 px, and the failure alert too» | Journey; `account` «… at 360 px …» | 0 |
| Ikke funnet | `shell` «Ikke funnet has no serious findings at 1280 px»; `accessibility` «Ikke funnet for a Student, passes axe at 1280 px» | the same two «at 360 px» | 0 |
| Tilgangskode (Hosted, accounts off) | `access` «passes axe at 1280 px and 360 px, …» | the same test | 0 |
| Error page (new) | `error-pages` «keeps the shell …» and «a failing layout …» | the same two | 0 |

**Also checked** (`accessibility`, «is bokmål, has bounded controls …» and «includes Søknad with accounts off and Tilgangskode»), on every screen above except Hjem logged in, the Hosted Registrer deg and the error page: `lang="nb"`, no sideways scroll at 360 px and at 320 px, and that every visible, active button, field and disclosure, and every link drawn as a button, is bordered in `edge`, `edge-hover`, `ink` or `rust`. The border check runs at 1280 px, at 360 px and at 360 px with the menu open (Tilgangskode has no menu), and asserts at least one control each time, except Ikke funnet at 1280 px, where the ways on are links. Links without a border are not part of it. Hjem logged in and the error page have the language and scroll checks in their own tests, without the border check. No fault was found.

**Does not cover:** Chromium only; findings axe rates minor or moderate; what axe cannot judge (reading order, whether a name makes sense); touch targets of 44 px (axe checks 24 px); not every error and notice state on every screen. The error pages were checked with failures made in the browser only: no error was thrown on the server.

### What else NFR-2 and NFR-3 ask

This story added no check for these. «Covered» names an existing test, which passed in the run above.

| Part | Covered | Not checked |
| --- | --- | --- |
| Touch targets of 44 px | | Not checked as a rule over the screens. By hand: [section 6](#6-real-phone-helene), row 6 |
| Errors tied to their field | Job ad: `application-form` «input 1: tells which field is invalid when the first ones are fine»; file picker: `application-cv` «input 2: a .docx is rejected in the field before any request, …»; Tilgangskode: `access` «shows «Feil tilgangskode.» for a wrong code and keeps the text» | Registrer deg, Logg inn and Profil: no test asserts that the error describes the field |
| Progress announced with `aria-live`, once per phase | `gaps` «speaks the phase-1 line, then one phase-2 line for both sections» (accounts off) | The count with accounts on |
| Meaning never by colour alone | `applications-history` «two Applications: the summary, …» (score and Verdict in words); `application-pulse-plot` «draws the full plot at 1280 px …» («FUNNET», «MANGLER»); `letter-check` «a warning per flagged word … and the words are underlined in the text» | Not checked as a rule over every state |
| Text alternatives | `home` «draws the Example ad between the action block and the outputs, …» (the plot is an image with a name); `application-pulse-plot` «shows a flat, hidden plot on the form …» | That every icon is hidden from assistive technology |
| NFR-3: a single column on a phone | Hjem: `home` «is one column at 360 px»; Tone choice: `letter` «stacks at 640 px or less …»; Letter actions: `letter-actions` «go full width under the Letter …» | The other screens and parts |
| NFR-3: the menu collapses at 640 px and below | `shell` «collapses behind Meny at 360 px and closes on Esc» | The boundary itself (640 against 641 px) |

**Not part of this story:** the wrong-input tour of PRD §9.3, last recorded in [core-flow-checkpoint-2026-11-20.md](core-flow-checkpoint-2026-11-20.md), section 4; and UJ-1 on the Hosted version.

## 3. Contrast

**Date and tester:** 2026-11-30, Claude. **What was run:** `npx vitest run test/contrast.test.ts`, which computes the WCAG relative luminance ratio from the colours in `src/app/globals.css`, and in the browser the axe `color-contrast` rule on the screens of section 2 and the border check above. Result: **pass**. No colour needed to change.

Text, at least 4.5:1:

| Pair and ratio | Where |
| --- | --- |
| `ink` on `ground` 14.94, `lift` 13.34, `lift-2` 12.16, `field` 15.64, `hover` 14.33, `alert-ground` 13.86 | body text, letter, typed text, rows, errors, pressed buttons |
| `ink` on the plot label plate 13.01 | plot labels and state words |
| `ink-2` on `ground` 8.48, `lift` 7.57, `lift-2` 6.90, `hover` 8.13 | hints, ledes, banner note, tone hints, row employer, nav links |
| `ink-2` on the plot label plate 7.39 | plot paragraph numbers |
| `placeholder` on `field` 6.44, `ground` 6.16 | placeholder |
| `ground` on `ink` 14.94, `button-primary-hover` 16.93, `sand` 10.47 | primary button (rest, hover, pressed), skip link |
| `ground` on `moss` 8.69, `rust` 6.03, `amber` 9.05, `sand` 10.47 | code strips; selected text |
| `rust` on `ground` 6.03, `alert-ground` 5.59 | the «Feil» and «Sjekk» strips |

Non-text, at least 3:1:

| Pair and ratio | Where |
| --- | --- |
| `edge` on `ground` 5.66, `field` 5.92, `lift` 5.05, `lift-2` 4.60, `hover` 5.42, `alert-ground` 5.25 | control boundaries (buttons, fields, file picker, CV disclosure, tone choice, radio); link underline |
| `edge-hover` on `field` 9.78, `ground` 9.35 | hovered field border |
| `ink` on `ground` 14.94, `field` 15.64, `lift` 13.34, `lift-2` 12.16, `hover` 14.33 | primary-button fill, focused and hovered borders, checked radio, dialog edge, plot lines |
| `button-primary-hover` on `ground` 16.93; `sand` on `ground` 10.47 | primary-button fill on hover and pressed |
| `amber` on `ground` 9.05, `lift` 8.08, `lift-2` 7.36, `hover` 8.68, `alert-ground` 8.40, `board` 9.54, `field` 9.47 | focus ring, current page, selected tone, radio mark, Evidence underline, link hover, progress trace, disclosure chevron |
| `ink-2` on `ground` 8.48 | progress baseline, compact-plot leaders |
| `rust` on `ground` 6.03, `field` 6.31, `lift` 5.38, `alert-ground` 5.59 | error and alert borders, letter-flag underline, «Mangler» plot marker |
| `moss` on `ground` 8.69, label plate 7.57; `rust` on label plate 5.25 | plot markers |
| `mute` on `board` 3.23 | scrollbar thumb on its track |

Exempt or decorative, so not held to a floor:

| Pair | Ratio | Reason |
| --- | --- | --- |
| `disabled-ink` on `ground`, `lift` | 4.44, 3.96 | label of an inactive control (WCAG 1.4.3) |
| `disabled-edge` on `ground` | 1.71 | border of an inactive control (WCAG 1.4.11) |
| `rule` on `ground`, `lift` | 1.62, 1.44 | dividers and the letter view's outline; never the boundary of a control |
| `plot-flat` on `ground` | 2.06 | flat preview plot, decoration, `aria-hidden` |
| `mute` on `ground` | 3.07 | the «·» in catalogue headings, decoration, `aria-hidden` |
| `amber` on `ink`, `sand` | 1.65, 1.16 | never adjacent: the focus ring sits outside, over a ground gap |

**Does not cover:** a contrast tool operated by hand on screenshots or on a real display; thin strokes as they are anti-aliased; the list of pairs is read from the components by Claude, so a pair missed there is not computed.

## 4. Language

**Date and tester:** 2026-11-30, Claude, against EXPERIENCE.md «Voice and Tone» and bokmål.

**What was read:** all of `src/shared/ui/messages.nb.ts`; a search of `src/app` and the module `ui` folders for text outside it (only the `.docx` title «Søknadsbrev», which is bokmål); and the visible text, hidden text, accessible names, placeholders and page titles of these screens in Chromium with `example-nordic-digital`, the Fixture with English terms: Hjem (logged out, logged in, 360 px), Registrer deg and Logg inn with errors, Profil empty and saved, Søknad without a CV, form and result, Historikk empty and with an entry (also 360 px), the saved Application, Konto, Ikke funnet, Søknad with accounts off, and Tilgangskode with an error. `src/shared/ui/messages.test.ts` keeps the rules a machine can check (no exclamation mark, emoji or straight quotation mark, a space in thousands and before «%»), in the fixed strings only: a message built by a function is not read by it.

**Faults found and fixed:**

| Fault | Fix | Test |
| --- | --- | --- |
| A page that failed to render showed Next's English default («This page couldn’t load») | `error.tsx` and `global-error.tsx` with «Noe gikk galt», «Prøv igjen» and «Til Hjem» | `e2e/error-pages.spec.ts` |
| «Passordet kan ha høyst 1000 tegn.» had no thousands separator | «1 000 tegn» | `messages.test.ts` |
| The compact plot caption read «Viser de 1 av … avsnittene» for one paragraph | «Viser det ene …» | `messages.test.ts` |

**Accepted limit (EXPERIENCE.md, Language of parts):** quoted lines from the Job ad and the CV carry no language tag. They stand under `lang="nb"` also when they hold English words («stakeholders», «pull requests», «TypeScript»), so a screen reader may pronounce them as Norwegian.

**Noticed, not changed** (each needs a decision, in Story 7.5 or by Helene):

- The AI notice says «Du blir bare spurt denne ene gangen i denne nettleserøkten.». That is untrue with accounts on: the Student is asked once per account, not once per browser session. Changing the notice text also changes its version, so every earlier consent would be asked again. **Changed 2026-12-01 (Helene's decision):** with accounts on the line now says «for denne kontoen», and the version prefix is `notice-4`.
- The Real-gap template and the names of the Historikk row buttons («Kopier brev for JA-001», «Last ned (.docx) for JA-001») are worded differently from EXPERIENCE.md's Key strings.
- The «Feil» and «Sjekk» strips are outlined rust text, where DESIGN.md describes filled code strips. The contrast passes either way.
- The new error-page strings («Noe gikk galt», «Siden kunne ikke vises. Prøv igjen, eller gå til Hjem.», «Prøv igjen», «Til Hjem») and the singular plot caption («Viser det ene …») are not in EXPERIENCE.md's Key strings.

**Does not cover:** states that were read in `messages.nb.ts` but not on screen (the AI notice, the expiry warning, the Daily-cap and Test-mode notices, the failure alerts, Letter warnings, the scanned-PDF alert, the restore notices); the AI-written Gap explanations, suggestions and Letters, which are judged in Story 7.1; the `.docx` opened in Word; a native speaker's judgement.

| Check | Date | Tester | Result |
| --- | --- | --- | --- |
| Read the interface text of every screen, with the example pair, for bokmål and the voice rules | | | ikke kjørt |

## 5. Keyboard

**Date and tester:** 2026-11-30, Claude. **What was run:** `e2e/uj1-keyboard.spec.ts` on the accounts server in Test mode at 1280 px: register, upload `cv.pdf` on Profil through the file chooser, correct a line of the extracted text, «Lagre», go to Søknad, fill in, choose the Tone with the arrow keys, submit, «Se gapanalysen», «Kopier» on a suggestion and on the Letter, «Last ned (.docx)». Only key presses; it asserts where focus is at each step, and after each Tab and arrow press that the amber ring is on it. Between the first suggestion and the Letter, each stop is another suggestion's «Kopier». Result: **passes**, after the fix below. `e2e/shell.spec.ts`, «UX-DR20 focus after client navigation», checks the fix on its own.

**Fault found and fixed:** after following a link, focus stayed on the link (or Tab went on from where the link had been), so the skip link was not next (EXPERIENCE.md, Focus order; deferred from Story 1.5). Focus now moves to the top of the document after a client-side navigation.

**Does not cover:** whether the ring is easy to see; the system's own file dialog; Firefox or Safari; the AI notice (Test mode never shows it); Logg inn, Historikk, the saved Application, Konto and the expiry warning, which this walk does not visit.

**Limits:** following a link to the page you are already on changes no address path, so focus does not move. The error pages neither move focus nor announce themselves, and under `error.tsx` the browser tab keeps the title of the page that failed (`global-error.tsx` sets its own).

**The walk by hand (Helene).** Steps: start the app (`docker compose up --build`), put the mouse away, and from Hjem use only Tab, Shift+Tab, Enter, Space, the arrow keys and Esc: register, upload a PDF CV on Profil, «rett en linje i CV-teksten», «Lagre», go to Søknad, «Bruk eksempelet» or fill in, choose a Tone, submit, follow «Se gapanalysen», «Kopier», «Last ned (.docx)», open Historikk and the saved Application, and log out on Konto. At each step: is the focus easy to see, does Tab follow the reading order, is anything out of reach or a trap? After each page change, is the skip link the first Tab?

| Check | Date | Tester | Result |
| --- | --- | --- | --- |
| UJ-1 by hand with the keyboard only | | | ikke kjørt |

## 6. Real phone (Helene)

**Getting the phone to the app.** `compose.yaml` publishes the app on `127.0.0.1` only, so a phone on the same network cannot reach the Docker app (section 1 of [accounts-manual-checks.md](accounts-manual-checks.md) assumes it can). Claude has not tried either of these:

- **Android, over USB:** with `docker compose up --build` running, turn on USB debugging, open `chrome://inspect` in Chrome on the laptop, and under «Port forwarding» forward port 3000 to `localhost:3000`. Open <http://localhost:3000> on the phone. The clipboard works as on https.
- **iPhone, or no cable:** first stop the Docker app (`docker compose stop`), which uses the same port. Then, on a trusted home network, in a PowerShell window of its own, run the app on the host in Test mode, and open `http://<the laptop's address>:3000` on the phone:

  ```powershell
  $env:E2E="1"; $env:TEST_MODE="true"; $env:DATABASE_URL="pglite://memory"
  $env:ENCRYPTION_KEY = node -e "process.stdout.write(require('crypto').randomBytes(32).toString('base64'))"
  npm run build
  npx next start -H 0.0.0.0 -p 3000
  ```

  Windows may ask whether to let Node through the firewall; the phone cannot connect until it is allowed on the private network.

  **While this runs, anyone on that network can use it:** `E2E=1` creates the test user with the password published in the README, and registration is open. Use made-up data only, and close the window as soon as you are done.

  Over plain http a phone browser gives the page no clipboard, so «Kopier» shows «Kopier med Ctrl+C, eller hold inne på mobil.». That checks the fallback only: «Kopier» itself (row 3) is checked only on a route where the phone has a clipboard, which is the USB one.

Put `data/fixtures/example-nordic-digital/cv.pdf` on the phone first.

| # | Date | Tester | Phone and browser | Check | Result |
| --- | --- | --- | --- | --- | --- |
| 1 | | | | Register or log in. On Profil, upload the PDF from the phone, read the text, «Lagre». | ikke kjørt |
| 2 | | | | On Søknad, paste the ad, fill in title and employer, submit, and read the whole result. Nothing scrolls sideways and everything can be pressed. | ikke kjørt |
| 3 | | | | On the USB route: «Kopier» on the Letter, then paste into another app. | ikke kjørt |
| 4 | | | | «Last ned (.docx)», then open the file on the phone. | ikke kjørt |
| 5 | | | | While Hjem and the result load, watch the pulse plot: it is first drawn wide and then redrawn narrow. Does the page jump so that it bothers you? (Deferred from Story 2.9.) | ikke kjørt |
| 6 | | | | Open «Meny» and follow its links to Historikk, a saved Application and Konto. Is every button and link easy to hit with a finger, and does each of these screens read well without scrolling sideways? | ikke kjørt |

## 7. Screen reader (Helene)

Use NVDA with Chrome or Firefox on the laptop, or VoiceOver or TalkBack on the phone.

| # | Date | Tester | Screen reader | Check | Result |
| --- | --- | --- | --- | --- | --- |
| 1 | | | | UJ-1: every field has a name, errors are read and take focus, headings read in order. | ikke kjørt |
| 2 | | | | On Søknad, exactly two announcements per Application: the score, then the AI sections. | ikke kjørt |
| 3 | | | | On Registrer deg and Logg inn, press «Vis» and «Skjul». The button changes its name and also says pressed or not pressed. If that reads as confusing or twice over, the change is a fixed name with `aria-pressed` (deferred from Story 1.6). | ikke kjørt |
| 4 | | | | Follow links in the app bar. The new page is announced, the next Tab reaches «Hopp til hovedinnholdet», and moving focus to the top does not make the reader read out the whole page. | ikke kjørt |

The rows of [accounts-manual-checks.md](accounts-manual-checks.md), section 3, cover the account screens and are not repeated here.
