---
title: 'Story 7.3: Finish the README and do a clean-machine dry run'
type: 'chore'
created: '2026-12-01'
status: 'done'
baseline_revision: '83fd3c0c03b9049f1d419048bd7b053b06b83e40'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
warnings: ['oversized']
deferred:
  - summary: >-
      The two-column «Direkte» Letter is under the 250-word minimum (232 words) and has neither a fix nor a recorded acceptance, so it is not among the README's accepted limits.
    evidence: |-
      docs/qa/rewording-manual-checks.md row L5 (2026-11-22); the product owner's accepted limits of 2026-11-30 name L2, R1, L7 and the CV-entry boundary only.
    location: >-
      docs/qa/rewording-manual-checks.md
    severity: low
---

<intent-contract>

## Intent

**Problem:** The Examiner installs and runs the app from `README.md` alone (NFR-9, SM-4, examiner criterion 6). The README has the run commands but lacks the purpose and screenshot, the environment variables, the journeys UJ-1 and UJ-3, the folder overview, the document links, the course-end deletion (FR-23) and the accepted limits, and no dry-run record exists.

**Approach:** Finish the README with every item of the Story 7.3 criterion, checked against the code and files it describes; take one screenshot from the Playwright server in Test mode with the Example pair; and write `docs/qa/clean-machine-dry-run.md` with the steps, timing fields and empty Windows and macOS/Linux rows for a person, plus separate rows for what `ci` and Claude did.

## Boundaries & Constraints

**Always:**
- Every statement in the README is true of the delivered app and was checked against code, UI strings, `compose.yaml`, `ci.yml` or a record in `docs/qa/`.
- The README stays in the languages it has (Norwegian course header, English run sections).
- The named Docker, Engine and Compose versions are the ones on the machine that ran the checks.
- A `docs/qa/` row Claude fills names the date, tester «Claude», exactly what was run and what it does not cover. Rows for a person stay empty or «ikke kjørt».
- Accepted limits named in the README: the three L2 findings in the live `letter-1` Letters, the R1 failure «stakeholders», the false Letter flag «autorisert regnskapsfører», the CV-entry boundary, and a failed AI-section save showing only when the Application is reopened.

**Never:** No change to application code, `compose.yaml`, `Dockerfile`, `package.json`, `data/`, `drizzle/`, setup or migrate scripts, prompts, Cached responses or Answer keys. No PRD, UX, architecture or epics change (Story 7.5). No new package. No live AI request, no reading of `.env` or `.data/`, no `docker compose up` of the app, no Hosted change (reading the front page and `/api/health` is allowed). The text `FEATURE_ACCOUNTS` does not appear in the README (`test/accounts-default.test.ts`). No dry run, timing or manual check is recorded as done unless a person did it.

</intent-contract>

## Code Map

- `README.md` -- 44 lines today. Keep the course header, the test-user table (`test/seed-user-agreement.test.ts` reads email and password in backticks) and the Hosted facts. Wrong today: «the first build is slow: it downloads Node and Chromium» -- `up --build` builds only the `app` target; Chromium is in the `test` target of `Dockerfile`.
- `compose.yaml` -- services `db`, `app`, `test` (profile `test`); ports 127.0.0.1:3000 and 54320; `.env` optional (`required: false`, Compose 2.24+); volumes `pgdata`, `appdata` (secrets file). Read only.
- `.github/workflows/ci.yml` -- builds both images with the BuildKit cache, `docker compose run --rm test`, `db:check`, `up -d --wait --no-build app`, smoke, `down -v`. Read only.
- `src/shared/server/config.ts` -- every environment variable (`envSchema`), Test-mode rule (live needs provider, model and key), Hosted rules, `FEATURE_DEFAULTS`. `.env.example` lists the names. `src/modules/ai/server/daily-cap.ts` -- `DAILY_CAP = 30`.
- `src/shared/ui/messages.nb.ts` -- exact button and screen names for UJ-1 and UJ-3 («Lag skreddersydd søknad», «Registrer deg», «Lagre», «Bruk eksempelet», «Analyser og skriv utkast», «Kopier brev», «Last ned (.docx)»).
- `playwright.config.ts` -- server 3107: accounts on, Test mode, `E2E=1` (seeds the test user), made-up key. `e2e/support/application.ts`, `e2e/seed-user.spec.ts` -- login and Example flow for the screenshot.
- `docs/qa/rewording-manual-checks.md` -- source of the L2, R1, L7 wording. `_bmad-output/implementation-artifacts/epic-6-retro-2026-11-25.md` finding 7 and `spec-6-7-*.md` -- the unshown phase-2 save failure. `src/modules/integrity/core/cv-entries.ts` -- entries are split on blank lines only.
- `docs/qa/accounts-manual-checks.md` section 1 -- says a phone on the same network can reach the Docker app; it cannot. `docs/qa/timing-accessibility-language.md` section 6 -- two untried routes. Both are manual rows not yet run.
- `docs/` -- `technology.svg`, `tech-stack.svg`, `architecture.md`, `qa/`. The screenshot goes in `docs/screenshot-soknad.png`.
- Link targets: brief `_bmad-output/planning-artifacts/briefs/brief-JobAssistant-2026-09-11/brief.md`; PRD `prds/prd-JobAssistant-2026-10-31/prd.md` (heading «## 11. Changes from the brief and the UX specification»); UX `ux-designs/ux-JobAssistant-2026-11-09/{EXPERIENCE,DESIGN}.md`; `architecture/architecture-JobAssistant-2026-11-13/ARCHITECTURE-SPINE.md`; `epics.md`; `.memlog.md` files (decision logs); `.logs/helise-26/` (session logs; never edited).

Facts gathered while planning (2026-12-01), for the README and the record:

- This machine: Windows 11 Home, Docker Desktop 4.87.0, Engine 29.7.2, Compose v5.4.0; Docker has 6.7 GiB of memory and 16 CPUs. The local Docker test has before been killed for memory here with no assertion failure (`.logs/helise-26/issues.md`, stories 6.6 and 6.7).
- `ci` run 46632546598 on `main` commit `7917b8a` (2026-12-01, ubuntu-latest, success): build of both images 2 min 44 s (with the BuildKit cache, so not a cold build), `docker compose run --rm test` 8 min 58 s, start until healthy 13 s.
- Hosted, read on 2026-12-01 with two GETs: the front page of <https://g32-grotting.vercel.app/> answers 307 to `/tilgang`; `/api/health` answers 200 `{"ok":true,"data":{"hosted":true}}`.
- The repository `IBE160-2026/G32-grotting` is public, so cloning or downloading the ZIP needs no account. Longest tracked path: 118 characters.
- The Cached Example answers are labelled `openrouter`, `anthropic/claude-sonnet-5.5`, `keywords-1`, `letter-1`, `gaps-4`; the Cached Gaps hold the «stakeholders» suggestion the R1 row failed. In Test mode the Example pair shows the saved AI Keyword list (score seen as 63 %, while the code-only list gives 64 %): take the number from the screen.

## Tasks & Acceptance

**Execution:**
- `docs/screenshot-soknad.png` -- new: the result of «Bruk eksempelet» on the Playwright-style server (Test mode, accounts on, test user), viewport screenshot; no personal data.
- `README.md` -- rewrite: what the app does and for whom, screenshot; Docker prerequisite with tested version and how to get the repository without other installs; the three commands; test user; UJ-1 and UJ-3 steps (Test mode behaviour included); environment variables and live-key run; Hosted note (frozen skeleton, no AI, Access code with the submission); accepted limits; data and course-end deletion (FR-23), Hosted and database taken down after grading; folder overview; links; developer loop.
- `docs/qa/clean-machine-dry-run.md` -- new: pass criteria, the steps with a time field each, run-condition fields (who, knows the project, machine, limitation), empty rows for Windows and for macOS or Linux; Claude's own rows (links, commands, screenshot, Docker test, Hosted GET); a separate `ci` row saying why it is not the dry run.
- `docs/qa/accounts-manual-checks.md`, `docs/qa/timing-accessibility-language.md` -- correct only the phone instruction (procedure text, no result row touched).
- `_bmad-output/implementation-artifacts/sprint-status.yaml` -- `7-3-...: review`, `last_updated`.

**Acceptance Criteria:**
- Given the README, when its items are compared with the Story 7.3 criterion, then each of: purpose and audience with screenshot, Docker with tested version, three commands, environment variables and live-key run, UJ-1, UJ-3, test user, Hosted note, folder overview, brief (marked approved proposal), PRD and §11, UX, architecture, epics, `docs/qa/`, session logs, course-end deletion and take-down is present.
- Given every relative link and image in the README and the dry-run record, when resolved from its file, then the target is a file or folder tracked by git, and every heading anchor exists.
- Given the three README commands, when compared with `compose.yaml` and `ci.yml`, then the services and flags exist and the differences from `ci` are written in the record.
- Given the dry-run record, when read, then every cell that needs a person is empty or «ikke kjørt», and every filled result names Claude, the date, what was run and what it does not cover.
- Given the merge, when `sprint-status.yaml` is read, then Story 7.3 is `review` and `epic-7` stays `in-progress`.

## Spec Change Log

## Review Triage Log

### 2026-12-01 — Review pass
- verdicts: 27 findings — high 0, medium 3, low 19, false 5, maybe-false 0
- findings:
  - `[low]` `[patch]` Blind: the live-AI section did not say what leaves the machine — paragraph added from the AI notice and `run-ai.ts` (contact details are removed from the CV text only).
  - `[low]` `[patch]` Blind: the Test-mode rule was wrong for the Gap analysis (`adapters/cached.ts` keys it on CV and ad) — stated separately for the two sections.
  - `[medium]` `[patch]` Blind: UJ-1 followed in order without a key gave «Ikke tilgjengelig i testmodus», the condition came after step 7 — moved above the steps, naming `ad.txt` and `meta.json`.
  - `[low]` `[defer]` Blind: the limits list omits the untagged quoted lines, the error-page limits and the 232-word «Direkte» Letter — the intent names which accepted limits go in the README and the first two are recorded in `docs/qa/`; the Letter length has no recorded decision, so it is deferred.
  - `[low]` `[patch]` Blind: an iPhone-only tester had no instruction for row 8 — the phone paragraph says the USB route is Android only and what to leave «ikke kjørt».
  - `[low]` `[patch]` Blind: the run-conditions table had no place for memory, CPUs or network — columns added.
  - `[low]` `[patch]` Blind: the memory warning gave no way out — «give Docker more memory and run again»; no untested amount named. Disk space and cold build time are not measured and not claimed.
  - `[low]` `[patch]` Blind: run steps lacked the folder for `docker compose ps`, a stop that keeps data and an install link — added.
  - `[low]` `[patch]` Blind: «put a variable in `.env`» was wrong for the three set by `compose.yaml` — limited to the AI settings and `TEST_MODE`.
  - `[medium]` `[patch]` Blind: no evidence yet that the whole suite passes for this change — `npm test` and the Docker test run after review and are recorded in `docs/qa/clean-machine-dry-run.md`; the temporary link script stays outside the repository.
  - `[low]` `[reject]` Blind: the screenshot shows the score but not the Gap analysis or the Letter — the criterion asks for one screenshot; a second image is more than a direct correction.
  - `[low]` `[patch]` Blind: root files unexplained in the folder overview — row added.
  - `[low]` `[patch]` Edge: a keyword list saved by an earlier live run is reused in Test mode (`keyword-source.ts` `readSaved`) — UJ-3 says to run `down -v` first.
  - `[low]` `[patch]` Edge: an own ad with under 3 keywords gets no score — sentence qualified.
  - `[medium]` `[patch]` Edge: the developer loop after the Docker app stops in setup on the key check (`scripts/setup.ts` `checkKeyStep`) — said, with the way out.
  - `[low]` `[patch]` Edge: no USB route for an iPhone — as the Blind row above.
  - `[low]` `[patch]` Edge: `timing-accessibility-language.md` pointed to the removed heading «Live AI» — pointed to the new heading.
  - `[low]` `[patch]` Edge: the Test-mode rule — as the Blind row above.
  - `[low]` `[patch]` Verification (other finding): the 63 % in three places would go stale unnoticed after a re-recording — the dry-run record says to check them then.
  - `[low]` `[patch]` Intent: `ci` was prose, not its own row — table row added.
  - `[low]` `[reject]` Intent: `docker compose up --build` and `down -v` were not run — this build may not start the app; the record says so and `ci` runs both services' start and `down -v`.
  - `[false]` `[reject]` Intent: the screenshot came from a copy served with port 3107's settings — it is the same build command and environment as the Playwright server, and the record states how it was taken; no wrong picture results.
  - `[low]` `[reject]` Intent: «Tested with» includes Compose v5.4.0 — the version is read from the machine; the test command is run with it in this story, the app start is covered by earlier use and `ci`, and the record says what was not run.
  - `[false]` `[reject]` Intent: Claude's own rows say «pass» — each names what it does not cover and none is a dry-run or manual row.
  - `[false]` `[reject]` Intent: «Åpne», «Logg ut» and «Ikke laget.» were only read in code — the record says exactly that, and the browser tests of `npm test` cover the first two.
  - `[false]` `[reject]` Intent: changes the intent does not name (epic context, phone text, spec, extra README detail) — the context and spec are the workflow's, the phone steps are an open point assigned to 7.3, and no bad outcome is claimed.
  - `[false]` `[reject]` Intent: the changes were staged, not committed, and the base is a log commit ahead — the normal state during review.

## Design Notes

The story ends on `review`: the second acceptance criterion (a person, a clean machine, two operating systems) cannot be met by an agent.

Choices where the criterion was open: «the session logs» also covers the decision logs (`.memlog.md`), as NFR-9 says; the clock of the dry run starts before Docker is installed and stops at the first Example result, and the test run is timed separately; getting the repository may be `git clone` or the ZIP download, so Docker stays the one prerequisite.

## Verification

Working rules for whoever implements: edit the working tree only (no commit, push, stash, reset, clean or branch switch; never write under `.logs/`); keep temporary scripts outside the repository; do not run `docker compose run … test` or the full Playwright suite here (they run after review). For the screenshot start `next build` and `next start` on a free port with the environment of server 3107 in `playwright.config.ts` and stop the server afterwards; never print environment values.

**Commands:**
- a script in the scratchpad that resolves every Markdown link and anchor against `git ls-files` -- expected: no missing target
- `npm test` and `npm run typecheck` -- expected: green
- `docker compose run --rm --build test` -- expected: green; a memory kill or timeout is recorded and `ci` decides

**Manual checks (if no CLI):**
- Look at the screenshot: Test-mode banner, score, keyword lists, made-up data only.

## Auto Run Result

Status: done (the story itself stands as `review` in `sprint-status.yaml`).

**Summary.** `README.md` now holds every item of the Story 7.3 criterion, with one screenshot (`docs/screenshot-soknad.png`) and the accepted limits. `docs/qa/clean-machine-dry-run.md` holds the steps, timing fields and empty Windows and macOS/Linux rows, with Claude's checks and the `ci` run as separate rows. No dry run has been made.

**Still open, needs a person (second acceptance criterion).** A dry run on a clean Windows machine and on a clean macOS or Linux machine, recorded in sections 2 to 4 of `docs/qa/clean-machine-dry-run.md`.

**Files.**
- `README.md` -- finished.
- `docs/screenshot-soknad.png` -- new.
- `docs/qa/clean-machine-dry-run.md` -- new.
- `docs/qa/accounts-manual-checks.md`, `docs/qa/timing-accessibility-language.md` -- phone instruction and one README reference corrected; no result row touched.
- `vitest.config.ts` -- at most four workers (added after review, see below).
- `e2e/ai-notice.spec.ts` -- two existing tests wait for the score before their assertions (added after review).
- `_bmad-output/implementation-artifacts/sprint-status.yaml`, `epic-7-context.md` -- story status; context recompiled.
- No file deleted or moved.

**Found by the checks after review, and fixed** (the spec's file list did not foresee these two):
- The README's test command failed on the developer's machine (16 CPUs, 6.7 GiB for Docker): 22 of 165 Vitest files, only timeouts and a `SIGKILL`. `maxWorkers` is now `max(1, min(4, CPUs - 1))`; on five CPUs or fewer, `ci` included, this is Vitest's own number. No timeout changed.
- Two tests of `e2e/ai-notice.spec.ts` («the Gaps request carries …», «AI_NOTICE_REQUIRED from the Gaps request …») failed in the container: they waited 5 s for the first answer of a cold server. Each now waits for that answer; every assertion is unchanged. With a 6 s delay injected both failed before and passed after.

**Choices where the criterion was open.** README in the languages it had; decision logs counted among «session logs»; the dry-run clock starts before Docker is installed and stops at the first Example result, the test run timed apart; ZIP download or `git clone`, so Docker stays the one prerequisite; one screenshot; the Example's number is read from the screen (63 %).

**Review.** Patched: 15 fixes (medium 3 entries: UJ-1 order, evidence of the full suite, developer-loop key mismatch; the rest low). Deferred: 1 (the 232-word «Direkte» Letter). Rejected: the screenshot shows the score only (the criterion asks for one); `docker compose up` and `down -v` not run (this build may not start the app; `ci` does); «Tested with» Compose v5.4.0 (read from the machine, the test command run with it); five false findings, with their refutation in the triage log.

**Follow-up review recommended: yes.** Unread by an independent reviewer: the README sentences added by the patches (what leaves the machine, Test-mode inputs, the developer-loop key mismatch, which comes from reading `scripts/setup.ts` and was not run), `vitest.config.ts` and the change in `e2e/ai-notice.spec.ts`.

**Verification.**
- Link check of the four documents against the index: 38 relative links, 0 broken.
- `npm test` on the final tree: exit 0; Vitest 166 files, 1971 passed, 2 expected failures; Playwright 412 of 412. `npm run typecheck`: exit 0.
- `docker compose run --rm --build test` on the final tests: exit 0 after 303 s; Vitest 1970 passed, 2 expected failures, 1 skipped; Playwright 412 of 412. Two earlier runs failed and are recorded in `docs/qa/clean-machine-dry-run.md`.

**Residual risks.** `docker compose up --build`, `down -v`, the ZIP download and a build without cache were not run here. One passing Docker run says little about instability. The `ci` figures in the record are from a commit before this story.
