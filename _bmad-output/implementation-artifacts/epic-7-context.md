# Epic 7 Context: Hand in a gradable app (never cut)

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

The Examiner can run the delivered app from the README alone on a clean machine, see the frozen Hosted skeleton (no AI, no Student data), and trace every feature to a requirement, with the QA evidence and the planning documents matching what was built. This is the final period (12–15 December 2026), never cut or compressed. The last commit on `main` at the 15 December deadline is what gets graded, and process, README and repository tidiness weigh heavily.

## Stories

- Story 7.1: Record the final checklist runs
- Story 7.2: Check timing, accessibility and language on the finished app
- Story 7.3: Finish the README and do a clean-machine dry run
- Story 7.4: Clean the repository and scan for secrets
- Story 7.5: Match every planning document to the delivered app

## Requirements & Constraints

**QA records (`docs/qa/`)**
- Each manual check has a row with procedure, dated pass/fail and tester. Kept whatever else slips: the AI-text checklist runs, clean-machine dry run, accessibility checks, timed runs and wrong-input tour.
- Final prompt version: 3 live runs per Fixture, each checked on Letter (L1–L8), Gaps (G1–G5) and suggestions (R1–R3), with live outputs committed beside the results. Zero L2 (invented facts) and G2 (must-never-suggest) failures, all Integrity guard tests pass, and at least 70 % of the Answer keys' expected Rewordable gaps are shown with a suggestion, counted across Fixtures. An L2, G1, G2 or R1 failure means a prompt fix and a new set of three runs. Integrity checks are never loosened and Answer keys never edited to pass.
- The last Cached responses come from a live run of the final prompts, labelled with provider, model, prompt version and date; CI's prompt-version check passes.
- Timing, 5 runs per Fixture: score within 2 s in every run (saved Keyword list); AI sections within 60 s in at least 4 of 5.
- Evidence for the Examiner: index of AI-steering examples linked to session logs and commits, bugs found in AI-generated code with their fixes, and screenshots or a short recording of one live run.

**Accessibility, responsiveness, language**
- WCAG 2.2 AA on every screen: 0 serious or critical axe findings; text contrast at least 4.5:1, control boundaries 3:1; touch targets 44 px.
- UJ-1 walked keyboard-only, and once on a real phone including upload, «Kopier» and .docx download. Usable from 360 px, no horizontal scroll at 320 px.
- All interface text in bokmål, checked with the Fixture that has English terms; quoted ad lines not being language-tagged is an accepted limit to note.

**README and runnability**
- Clean machine to running app in Test mode within 15 minutes, prerequisites included. Docker is the only prerequisite (tested version named); no paid account or API key needed. One command starts app and database; one runs all tests, passing on the delivery commit.
- Contents: purpose and audience with screenshot; the three commands; environment variables and live-key run; UJ-1, UJ-3 and the local test user; Hosted URL noted as a frozen skeleton with no AI (Access code comes with the submission); folder overview; links to brief (marked as the approved proposal), PRD and its deviation log (§11), UX, architecture, epics, `docs/qa/` and session logs.
- It states that all stored Student data is deleted when the course ends and Hosted and its database are taken down after grading.
- Dry run on Windows and on macOS or Linux, recording who did it and limitations. Preferably by someone who doesn't know the project; otherwise a fresh VM, with that limitation noted.

**Repository and security**
- A secret scan of the full history finds nothing; result recorded. Access code, keys and `.env` are never committed.
- Biome passes, structure matches the architecture, no dead code, duplicate files or commented-out remains of AI attempts.
- Working files (including the UX `.working/` folder) removed or archived; the keep-alive workflow confirmed enabled through grading.

**Planning documents and traceability**
- PRD, UX, architecture and epics describe what was built: every assumption and open question closed; every cut and the AI-Keyword outcome (it applies) logged in PRD §11 with the criteria left undelivered. The brief is the approved proposal.
- Commits cite story or FR IDs; document changes name the changed IDs; each PRD change also gets a PRD memlog entry. Tests are named after requirement IDs. One branch and PR per story.

## Technical Decisions

- Hosted is frozen: a skeleton (Access code gate and app shell, no AI), and the README run is the delivery. Automatic deploys of `main` are switched off in `vercel.json`. Wording that expects a final deploy or live AI on Hosted must be reconciled with this; the Hosted check is that the existing skeleton answers at its URL.
- Accounts stay off by default on Hosted.
- Local run: Compose services `db`, `app`, `test`. README commands are `docker compose up --build`, `docker compose run --rm --build test` and `docker compose down -v`. No shell scripts. Compose, `.env.example` and README never set `FEATURE_*`.
- First start creates local secrets, migrates and seeds the test user. No AI key or `TEST_MODE=true` gives Test mode on Cached responses. Automated tests never make paid AI requests.
- Cached responses are written only by `scripts/record-cached.ts`; `scripts/qa-compare.ts` helps with G2 and G4. Both are reused here.
- Clean-up must respect the slice structure (`src/modules/<slice>/{core,server,ui}` plus `src/shared`), public entry points and Biome-enforced import boundaries.

## UX & Interaction Patterns

- Surfaces to check: Hjem, Registrer deg, Logg inn, Profil, Søknad with results, Historikk, Saved Application, Konto, Ikke funnet, and Tilgangskode if still in use.
- Voice: «du», fact first then reason; no exclamation marks, emoji, cheerleading or needless English loanwords; «71 %», «8. sep. 2026», sjevroner.
- Keyboard: Tab follows reading order; skip link first on every page; focus at document top after each navigation; defined focus moves for results, errors, dialogs, retry and «Bruk eksempelet».
- Exactly two live-region announcements per Application on Søknad (score, then AI sections); other status messages use a second polite region.
- Meaning never by colour alone; reduced motion respected; focus ring never clipped or removed.

## Cross-Story Dependencies

- Builds on Epics 1–6 complete. Items left for this epic are in the Epic 5 and 6 retrospectives, `deferred-work.md` and `docs/qa/` (several name Story 7.2 or 7.5).
- `docs/qa/rewording-manual-checks.md` records limits accepted on 2026-11-30 (L2 findings in current Letters, one R1 failure) that belong in the README and PRD §11. They do not change the zero-L2 criterion for the final runs.
- Live runs, real-phone and screen-reader walks, clean-machine runs and product-owner decisions need a person; never record them as done otherwise.
- A prompt change after 7.1 invalidates its runs and recordings.
- Clean-up (7.4) affects what the README (7.3) describes; document matching (7.5) goes last, reflecting the outcomes of the others, including added files that the secret scan should cover.
