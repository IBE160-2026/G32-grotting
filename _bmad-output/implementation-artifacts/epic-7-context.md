# Epic 7 Context: Hand in a gradable app (never cut)

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

The Examiner can run the delivered app from the README alone on a clean machine, see the frozen Hosted skeleton (no AI, no Student data), and trace every feature to a requirement, with the QA evidence and the planning documents matching what was built. This is the final period (12–15 December 2026), never cut or compressed. The last commit on `main` at the 15 December deadline is what gets graded, and the repository and its history are graded together with the app.

## Stories

- Story 7.1: Record the final checklist runs
- Story 7.2: Check timing, accessibility and language on the finished app
- Story 7.3: Finish the README and do a clean-machine dry run
- Story 7.4: Clean the repository and scan for secrets
- Story 7.5: Match every planning document to the delivered app

## Requirements & Constraints

**QA records (`docs/qa/`)**
- Each manual check has a row with procedure, dated pass/fail and tester. Kept whatever else slips: the AI-text checklist runs, clean-machine dry run, accessibility checks, timed runs and wrong-input tour.
- Live runs, real-phone, keyboard and screen-reader walks, clean-machine runs and product-owner decisions need a person; leave those rows blank or «ikke kjørt». An automated check gets its own row and never stands in for a manual one.
- Final prompts: 3 live runs per Fixture, checked on Letter (L1–L8), Gaps (G1–G5) and suggestions (R1–R3), live outputs committed. Zero L2 (invented facts) and G2 (must-never-suggest) failures, all Integrity guard tests pass, and at least 70 % of expected Rewordable gaps shown with a suggestion. An L2, G1, G2 or R1 failure means a prompt fix and three new runs. Never loosen integrity checks or edit Answer keys to pass.
- The last Cached responses come from a live run of the final prompts, labelled with provider, model, prompt version and date.
- Timing, 5 runs per Fixture: score within 2 s in every run; AI sections within 60 s in at least 4 of 5.

**Accessibility, responsiveness, language**
- WCAG 2.2 AA on every screen: 0 serious or critical axe findings; text contrast 4.5:1, control boundaries 3:1; touch targets 44 px.
- UJ-1 keyboard-only, and once on a real phone including upload, «Kopier» and .docx download. Usable from 360 px, no horizontal scroll at 320 px.
- All interface text in bokmål. Quoted ad and CV lines not being language-tagged is an accepted, noted limit.

**README and runnability**
- Clean machine to running app in Test mode within 15 minutes, prerequisites included. Docker is the only prerequisite (tested version named); no paid account or API key. One command starts app and database; one runs all tests, passing on the delivery commit.
- Contents: purpose and audience with screenshot; the three commands; environment variables and live-key run; UJ-1, UJ-3 and the local test user; Hosted URL noted as a frozen skeleton without AI (Access code comes with the submission); folder overview; links to the brief (marked approved proposal), PRD and its deviation log (§11), UX, architecture, epics, `docs/qa/` and session logs.
- States that all stored Student data is deleted when the course ends and Hosted and its database are taken down after grading.
- Dry run on Windows and on macOS or Linux, recording who and any limitation; preferably someone new to the project, otherwise a fresh VM with that noted.

**Repository and security**
- A secret scan of the full history finds nothing, result recorded. Access code, keys and `.env` are never committed.
- Linter passes, structure matches the architecture, no dead code, duplicate files or commented-out AI remains.
- Working files removed or archived; keep-alive workflow enabled through grading.

**Planning documents, traceability, evidence**
- PRD, UX, architecture and epics describe what was built: assumptions and open questions closed; every cut and the AI-Keyword outcome (it applies) logged in PRD §11 with criteria left undelivered. The brief is the approved proposal and is not changed.
- Commits cite story or FR IDs; document changes name changed IDs; each PRD change gets a PRD memlog entry. Tests are named after requirement IDs. One branch and PR per story.
- Evidence: index of AI-steering examples linked to session logs and commits, bugs found in AI-generated code with fixes, and screenshots or a recording of one live run.

**Product-owner decisions of 2026-11-30**
- The zero-L2 criterion is formally changed in PRD §11, naming the findings in the current Letters; read narrowly, new L2 findings still fail. Apply also to the epics criterion for 7.1 and the final-checklist record.
- Accepted limits, to appear in README and documents: those L2 findings, the one R1 finding («stakeholders»), the false Letter flag «autorisert regnskapsfører», and the CV-entry boundary (not built). The README also notes that a failed AI-section save only shows when the Application is reopened.
- Encrypted «keyword lists» means each Application's stored analysis; the shared hash-keyed list is plain by design (reword the PRD, no code change).
- No other cuts and no questions to the lecturer.

## Technical Decisions

- Hosted is frozen: Access-code gate and app shell only, automatic deploys of `main` off; the README run is the delivery. Reconcile any text expecting a final deploy, deploy from `main` or live AI on Hosted; the Hosted check is only that the skeleton answers. Accounts stay off there.
- Local run: Compose services `db`, `app`, `test`; commands `docker compose up --build`, `docker compose run --rm --build test`, `docker compose down -v`. No shell scripts; Compose, `.env.example` and README never set `FEATURE_*`.
- First start creates local secrets, migrates and seeds the test user. No AI key or `TEST_MODE=true` gives Test mode. Automated tests never make paid AI requests.
- Cached responses are written only by the recorder script, never by hand. Prompt files and versions are locked until the final runs are recorded.
- Fixes respect the slice structure (`src/modules/<slice>` with `core`/`server`/`ui`, plus `src/shared`), public entry points and import boundaries; UI strings come from the message file.
- Where the code departs from architecture rules (some server files lack `server-only`; a Tone check only tests call), 7.5 must settle rule versus code; the schema file kept outside `contracts.ts` (avoids an import cycle) is deliberate and should be noted.

## UX & Interaction Patterns

- Surfaces: Hjem, Registrer deg, Logg inn, Profil, Søknad with results, Historikk, Saved Application, Konto, Ikke funnet, Tilgangskode, error page.
- Voice: «du», fact first then reason; no exclamation marks, emoji, cheerleading or needless loanwords; «71 %», «8. sep. 2026», sjevroner.
- Keyboard: tab follows reading order; skip link first; focus at document top after navigation; defined focus moves for results, errors and dialogs.
- Exactly two live-region announcements per Application on Søknad (score, then AI sections). Meaning never by colour alone; reduced motion respected.
- UX documents still differ from the app (catalogue nav text, History row button names, error-page strings, «Feil»/«Sjekk» strip styling); 7.5 corrects the documents.

## Cross-Story Dependencies

- Builds on Epics 1–6. Leftovers are in the Epic 5 and 6 retrospectives, `deferred-work.md` and `docs/qa/`.
- 7.1, 7.2 and 7.4 stand as `review`: open human rows and the final-commit checks are listed in their `docs/qa/` records. One unused type in a locked prompt file is removed after the 7.1 runs.
- A prompt change after the final runs invalidates them and the final recording.
- 7.4's tidy-up precedes 7.3's folder overview. For 7.3, the existing phone-access steps for account checks fail because the app is published on localhost only.
- 7.5 goes last, reflecting the other stories' outcomes; files added since the secret scan should be scanned again.
