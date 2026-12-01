---
title: 'Story 7.4: Clean the repository and scan for secrets'
type: 'chore'
created: '2026-11-30'
status: 'done'
baseline_revision: 'b359846c57f3c188ef6145e01f84015034e5cef5'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
warnings: ['oversized']
deferred:
  - summary: >-
      No automated check scans commits made after this story, or tests that the secret-scan exemptions stay narrow.
    evidence: |-
      ci.yml has no gitleaks step and .gitleaks.toml is not scanned by gitleaks itself; an allowlist that lost condition = "AND" would suppress whole files while the recorded commands still print "no leaks found". The acceptance criteria ask for a scan and a record, not a CI step.
    location: >-
      .gitleaks.toml
    severity: medium
  - summary: >-
      The type alias KeywordsOutput is unused but was left, because the prompt files are locked.
    evidence: |-
      keywords/server/prompts/keywords.ts; remove it after the Story 7.1 runs are recorded. The prompt text and PROMPT_VERSION are not involved.
    location: >-
      src/modules/keywords/server/prompts/keywords.ts
    severity: low
  - summary: >-
      CI never checks .env.example for a feature flag, because the test image leaves .env* out.
    evidence: |-
      test/accounts-default.test.ts guards the read with existsSync and .dockerignore has .env*. A local npm test does check it. A fix changes .dockerignore.
    location: >-
      test/accounts-default.test.ts
    severity: low
  - summary: >-
      A session renewal that lands between an expired read and its delete keeps the row, but that one request answers 401.
    evidence: |-
      lookupSession in identity/server/sessions.ts; only at the 30-minute boundary. Pinned as current behaviour by a test added in this story.
    location: >-
      src/modules/identity/server/sessions.ts
    severity: low
  - summary: >-
      The architecture spine now holds its rules and an «As built» list of exceptions side by side, among them server files without the server-only line that AD-1 requires.
    evidence: |-
      ARCHITECTURE-SPINE.md «As built»; Story 7.5 decides whether the rules are reworded or the code changed.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-JobAssistant-2026-11-13/ARCHITECTURE-SPINE.md
    severity: low
---

<intent-contract>

## Intent

**Problem:** No secret scan of the history has been run or recorded, and the repository has never had a whole-code check for NFR-11 (structure against the architecture spine, dead code, duplicates, commented-out remains) or a clean-up of working files (PRD §5.2, NFR-7, NFR-11).

**Approach:** Scan the full history with a pinned gitleaks and exempt only literals confirmed made up; remove code shown to be unused; make the spine and the code agree; archive the working files; confirm `keep-alive`; run the follow-up review of 6.2 and 6.12 (Epic 6 retro item 25); record all of it in `docs/qa/`.

Story AC: (1) a secret scanner over the repository and its full history finds no secrets, recorded in `docs/qa/`; (2) Biome passes, folder and module structure matches the architecture spine, no dead code, duplicated file or commented-out remains; (3) the UX `.working/` folder and other working files are removed or archived, and `keep-alive.yml` is confirmed enabled for the grading period.

## Boundaries & Constraints

**Always:**
- Secrets are never printed, logged or committed; scans run with `--redact`; `.env` and `.data/` are not read. If anything may be a real secret: stop, name file and commit only.
- Remove only what a search and a green type check and test run show unused.
- Moves are `git mv`, content unchanged.
- A `docs/qa/` result names the date, tester «Claude», exactly what was run and what it does not cover. A row needing a person stays empty.

**Never:** No change to prompts, `PROMPT_VERSION`, `data/fixtures/**`, Answer keys, `canonVerbatim`/`checkCitation`, the FR-15/FR-17 checks, encryption, session expiry or the `studentId` rule. No new package, no `package.json`, lockfile, `Dockerfile`, `compose.yaml`, `drizzle/` or setup/migrate change. No Hosted change, no workflow or repository setting change, no live AI request, no history rewrite. No edit of `.logs/`, retros, earlier specs or recorded QA results. No feature, no refactor beyond what the AC or a found fault requires. No skipped or weakened test.

</intent-contract>

## Code Map

Findings of the investigation (2026-11-30, commit b359846). Scripts that produced them are in the session scratchpad.

- gitleaks `ghcr.io/gitleaks/gitleaks:v8.30.0` (digest `sha256:691af3c7c5a48b16f187ce3446d5f194838f91238f27270ed36eef6359a574d9`), `git --redact`: 32 findings in 355 non-merge commits, 63 with `--log-opts="--all --full-history -m"` (471 commits); same file/literal set, all rule `generic-api-key`. 10 distinct literals confirmed made up (32-byte test `ENCRYPTION_KEY`s that decode to readable ASCII; one `ACCESS_CODE` that is the digits then a–f; hyphenated test passwords) plus one file hash in `_bmad/_config/files-manifest.csv` (sha256 of `.claude/skills/bmad-ux/assets/key-screens.md`). Commit messages: 0 findings. All 113 GitHub PR heads are reachable locally. Only `.env.example` was ever added among env files.
- `biome.json` -- boundary rules; `biome check` passes on 478 files. No value-import cycle; one type-only cycle in `src/modules/ai/server/adapters/` (factory/live/cached/mock), erased at build.
- Relative cross-slice imports past Biome: only `application/server/schema.ts` and `profile/server/schema.ts` -> `../../identity/server/schema` (`studentIdRef`, AD-9). No `core` reaches another slice relatively.
- Dead code: `SQUARE` (`match/core/pulse-layout.ts`); unused type aliases `Explanation`, `Evidence` (`match/contracts.ts`), `FixtureMeta` (`shared/core/answer-key.ts`), `Saved`, `NextApplication`, `ApplicationLetter` (`application/contracts.ts`), `SavedJob` (`application/saved-contracts.ts`), `GapKind`, `GapExplanation` (`gaps/contracts.ts`), `KeywordsOutput` (`keywords/server/prompts/keywords.ts`: found unused, but **kept**: the prompt files are locked), `SaveProfileRequest`, `AiNoticeRequest` (`profile/contracts.ts`), `AccessRequest`, `AccessResponse`, `RegisterRequest`, `LoginRequest` (`identity/contracts.ts`); a third copy of `SESSION_EXPIRES_HEADER` in `identity/contracts.ts` used only by `identity/server/cookie.test.ts` (production uses `shared/server/handle.ts` and `shared/ui/session-clock.ts`).
- Names re-exported by an entry point that nobody imports through it: `ai/index` AiRequest, AiRunResult; `application/index` formatCatalogueNumber, ApplicationMeta, SaveAnalysisResult; `application/ui/index` useSavedApplication; `gaps/index` AnalyseGapsInput; `gaps/ui/index` GapEntry, NoCopyNote, GapsOutcome, SuggestionBox; `integrity/core/index` CheckLetterInput, LetterFlagKind, LetterSpan, CheckSuggestionInput, SuggestibleGap, SuggestionVerdict, ToneCheck, ToneName, ToneProblem, firstSentenceOf, cvEntries, ANECDOTE_MARKERS, MOTIVATION_PHRASES, UPGRADE_WORD_CV_FORMS, UPGRADE_WORD_SAME_FORMS, UPGRADE_WORDS; `keywords/core/index` KeywordPosition, KeywordStage, KeywordHit, Token; `keywords/index` ResolvedKeywords; `letter/index` GenerateLetterInput; `letter/ui/index` browserLetterCheckIo, LetterCheckJob, LetterCheckOutcome; `match/index` scoreOf, Verdict; `profile/index` ProfileSummary, ProfileView. Only the re-export lines are dead; the declarations are used inside their slices.
- Not dead (checked): all 367 message entries (31 are read by computed key); all script files (package scripts, CI, runbooks); no unused locals or parameters (`tsc --noUnusedLocals --noUnusedParameters`); no file that nothing imports; no commented-out code in 1787 comment blocks; no TODO or skipped test.
- Identical tracked files: only planning HTML (UX `.working/concepts/11-signal-varm.html` = `mockups/signal-varm.html`; one pair already in `_archive/`).
- Spine differences (`architecture-JobAssistant-2026-11-13/ARCHITECTURE-SPINE.md`): source tree lacks `test/`, `src/instrumentation*.ts`, `scripts/{bake-off*,db-check,qa-stub-proxy,time-score}`; `ai/ui` exists (spine: «ai has no UI»); `identity` imports `profile`'s index (diagram has only `profile --> identity`, which is the schema reference); `match/index.ts` is pure and has no `server-only` (used by `catalogue-register.tsx`; `scripts/record-cached.ts` imports it without the react-server condition, so do not add the line); many files in `server/` and `shared/server/content-hash.ts` lack `server-only` for the same script reason; `ai/core/lookup-key.ts` imports `shared/server/content-hash` (Biome forbids `node:crypto` in `shared/core`); `application/saved-contracts.ts` is a second contracts file (import cycle, accepted in the Epic 6 retro); `scripts/` and `test/` import slice internals; `checkTone` runs only in tests, not in `qa-compare.ts` (AD-14).
- `_bmad-output/planning-artifacts/ux-designs/ux-JobAssistant-2026-11-09/.working/` -- concept sketches; no document links into it (the `.memlog.md` names it as history); its HTML links stay inside the folder. `_archive/ux-JobAssistant-2026-09-11/.working/` is already archived. `_bmad/scripts/memlog.py append --workspace <dir> --type event --text ...` writes memlog entries.
- `gap_test/` -- live Gap answers behind Helene's checks (commit ea58639); nothing else references it.
- PRD folder `extract-*.md`, `reconcile-*.md`, `review-*.md` -- cited by `prd.md`, `addendum.md` and memlogs.
- `keep-alive` -- `gh workflow list`: active (id 419226334); last success run 46328420301, schedule, 2026-11-30T00:21:36Z; the 30 listed runs all succeeded.
- Follow-up review, 6.2: `identity/server/sessions.ts` (`lookupSession` race branches, correct on reading, no deterministic test), `login.ts` cleanup (correct; tested at `app/api/auth/auth-routes.test.ts:542`); a renewal landing between an expired read and the guarded delete keeps the row but answers this request 401 (30-minute boundary only). `identity/server/sessions.test.ts` is where the tests go.
- Follow-up review, 6.12: `test/fr19-privacy.test.ts` «no session» covers all 14 Student route files; `test/fr22-raw-rows.test.ts` searches raw strings, but its comment «A second Student ... another salt and hash» sits on a line that only counts hash parts (salt is tested in `identity/server/passwords.test.ts:14`); `test/accounts-default.test.ts` skips `.env.example` in the test image (`.dockerignore` has `.env*`), so `ci` never checks that file.
- `_bmad-output/implementation-artifacts/deferred-work.md` entries 1 (short relative imports) and the 2.4 core allow-list entry -- the import check answers them for today's code. `sprint-status.yaml` -- `7-4-...`, action item `epic-6-retro-item-25-...`.

## Tasks & Acceptance

**Execution:**
- `.gitleaks.toml` -- new: default rules plus allowlists that need rule, exact path AND exact literal (`condition = "AND"`, `regexTarget = "secret"`), one per reason -- narrowest possible; the file is written without printing the literals.
- `_bmad-output/planning-artifacts/ux-designs/ux-JobAssistant-2026-11-09/.working/` -- `git mv` to `_bmad-output/planning-artifacts/_archive/ux-JobAssistant-2026-11-09/.working/`; memlog entry saying where it went.
- `gap_test/` -- `git mv` to `docs/qa/gaps-live-runs/2026-11-21/`.
- The dead names in the Code Map -- remove the declarations and the unused re-export lines.
- `src/modules/identity/server/cookie.test.ts` -- compare the two production copies of the header name instead of the removed one.
- `src/modules/identity/server/sessions.test.ts` -- add deterministic interleave tests: another request extends between read and update; logout between them; a renewal lands between an expired read and the delete. Show each fails when its branch is removed, then restore.
- `test/fr22-raw-rows.test.ts` -- correct the misleading comment; no assertion change.
- `ARCHITECTURE-SPINE.md` and its `.memlog.md` -- add the missing files to the source tree and a short «As built» section for the other differences; no rule rewritten.
- `docs/qa/repository-cleanup.md` -- new: scan (commands that can be copied in PowerShell, version, digest, scope, counts before and after, every exemption with its reason, what is not covered), NFR-11 review, moves, `keep-alive`, follow-up review, empty rows for Helene's checks on the delivery commit.
- `deferred-work.md` -- «Story 7.4:» note on the two import entries.
- `sprint-status.yaml` -- action item 25 `done`; `7-4-...` `done` if every AC holds, else `review`; `last_updated`.

**Acceptance Criteria:**
- Given the committed branch, when gitleaks v8.30.0 scans all history with merge diffs, then it reports 0 findings, and removing `.gitleaks.toml` gives only the findings listed in `docs/qa/`.
- Given a new made-up key in another file, or another literal in an exempted file, when gitleaks runs with `.gitleaks.toml`, then it is reported.
- Given the cleaned tree, when the type check, `npm test` and the dead-code search run, then they pass and report none of the removed names.
- Given the spine and the tree, when a reader compares them, then each difference found is either in the source tree or in «As built».
- Given the move, when blobs are compared, then every moved file is byte for byte the same.

## Spec Change Log

## Review Triage Log

### 2026-11-30 — Review pass
- verdicts: 26 findings — high 0, medium 6, low 17, false 3, maybe-false 0
- findings:
  - `[low]` `[patch]` Blind: `KeywordsOutput` called an open point but listed nowhere — open-point list added to the QA record and a deferred entry here.
  - `[low]` `[patch]` Blind: F1–F3 have no follow-up outside the QA record — F1 and F2 fixed; F3 in the open points and deferred; the caller writes `issues.md`.
  - `[medium]` `[patch]` Blind: FR-19 and FR-22 searches that can never match — each secret is searched raw and JSON-escaped; a planted leak passed the old searches and failed the new.
  - `[low]` `[patch]` Blind: the reason for keeping the developer tools is partly false (no package scripts) — corrected.
  - `[medium]` `[patch]` Blind: the delivery re-check can pass without scanning history; command C omits emails and committer — fetch, shallow check, commit count and pass criteria added; command C widened.
  - `[low]` `[defer]` Blind: nothing scans later commits — deferred with the verification-gap entry.
  - `[low]` `[patch]` Blind: `keep-alive` record says nothing about the grading period — 60-day rule, earliest date, unknown end and who re-enables added.
  - `[low]` `[patch]` Blind: duplicate pairs inaccurately described and not justified — corrected, with the reason for each.
  - `[low]` `[patch]` Blind: moved Gap answers not traceable from their folder — `docs/qa/gaps-live-runs/README.md`; the recorded results are not edited.
  - `[low]` `[patch]` Blind: the new archive folder does not say what it holds — short README.
  - `[low]` `[patch]` Blind: the narrowness check cannot be repeated — replaced with the commands and cases, run again.
  - `[low]` `[reject]` Blind: this spec's counts differ from the delivered files — the only fix is to edit this build's spec; the QA record has 1788 and `.gitleaks.toml` has nine literals and one hash.
  - `[medium]` `[patch]` Edge: a failed or empty scan prints «no leaks found» — reproduced (0 commits, exit 0); pass criteria added.
  - `[medium]` `[patch]` Edge: a stale clone leaves newer GitHub commits unscanned — fetch of branches and pull request heads added.
  - `[low]` `[patch]` Edge: the spine's Tests row describes one Playwright server — «As built» bullet for the ten servers.
  - `[medium]` `[defer]` Verification: the exemptions are only checked by hand, and nothing scans later commits — deferred: a CI step is not asked for by the acceptance criteria and the invocation limits the work to them.
  - `[medium]` `[patch]` Verification: the re-check does not confirm a complete clone or record commits scanned — as the edge entries.
  - `[false]` `[reject]` Intent: review findings are not in `issues.md` — the invocation forbids this workflow to write `.logs/`; the caller writes them from its report, and they are in this spec and the QA record.
  - `[low]` `[patch]` Intent: the fourth 6.12 patch (QA wording) not reported — read and reported in section 5.
  - `[low]` `[reject]` Intent: «matches the spine» met mainly by changing the spine — a choice (Design Notes); changing about 17 server files risks the Story 7.1 recording script, and no `ui/` file imports them. Deferred to Story 7.5 above.
  - `[low]` `[patch]` Intent: «no dead code, no duplicated file» met in the narrower sense — what is left is now listed with reasons.
  - `[low]` `[patch]` Intent: «other working files» silent about three folders or files — named with reasons.
  - `[false]` `[reject]` Intent: Playwright had not run — by order: it runs after the reviews (see Verification).
  - `[low]` `[patch]` Intent: scan and `keep-alive` are earlier than delivery — the scan is run again on the committed branch; the delivery rows stay open for a person.
  - `[false]` `[reject]` Intent: the interleave tests simulate concurrency and login cleanup relies on an old test — each new test was seen to fail with its branch removed, and the cleanup test exists and covers the branch.
  - `[low]` `[patch]` Intent: no pointer from the Gap checks to the moved folder — the folder README links back; the recorded file is not edited.

## Design Notes

Choices (the simplest reading that keeps the AC text):
- «Finds no secrets»: findings confirmed made up are exempted by exact literal and path; history is not rewritten.
- «Structure matches the spine»: where the built code is deliberate and a change would add risk (the recording script of Story 7.1 loads files without the react-server condition), the spine is told what was built rather than the code moved. Story 7.5 may fold «As built» into the rules.
- «Other working files»: `gap_test/` moves; PRD `extract-*`, `reconcile-*` and `review-*` stay, since the PRD and addendum cite them as sources. `goal.md` (the build loop's instructions, in use) and `PRODUCT.md` stay.
- Developer tools (bake-off, stub proxy, time-score) are not dead code: package scripts or runbooks use them.
- The follow-up review is done here by reading code and tests; findings are fixed or listed.
- `done` if all three AC hold today; the re-check of the scan and `keep-alive` on the delivery commit is listed for Helene and Story 7.5.

Personal data and sessions (answered before the code, although no behaviour changes: only a duplicate constant is removed and tests are added):
- Encrypted in the database: `profiles.name`, `profiles.cv_text`, `applications.job`, `analysis`, `gaps`, `letter`, `letter_check`.
- Plain: ids, lower-cased email, timestamps, `match_score`, `seq`, revs, `fingerprint`, counters, `ai_notice_version`, `keyword_lists`; password only as a scrypt hash, session token only as SHA-256.
- Logs: error code, error name, route; AI task, model, token counts, duration. Browser: `sessionStorage` `ja.session.v1` (Job ad, title, employer, Tone, CV draft or one-off CV text, application id, notice version, last email, restore flags); cookie `ja_sid` is httpOnly.
- Back after logout: Student pages are `no-store`, so Back asks the server again and ends on Logg inn (`e2e/student-pages-cache.spec.ts`).
- PRD wording against architecture: FR-22 lists «keyword lists», the shared `keyword_lists` table is plain; Helene chose on 2026-11-30 to reword the PRD in Story 7.5.

## Verification

**Process limits for the implementer:** do not commit, push, switch branches or discard changes (never `git checkout -- .`, `reset --hard`, `clean`, `stash`, `add -A`, `add .`); `git mv` and staging named paths are allowed. Do not write in `.logs/` and do not run `sesjonslogg`. Do not read `.env` or `.data/`. No Hosted change.

**Commands:**
- `npm run typecheck` and `npx biome check` -- expected: no error
- `npx vitest run src/modules/identity test/fr22-raw-rows.test.ts` -- expected: pass
- `npm test` -- run after the review layers; expected: pass
- `docker compose run --rm --build test` -- not required (no listed path is touched); `ci` runs it
- gitleaks as in `docs/qa/repository-cleanup.md` -- expected: 0 findings

**Manual checks (Helene, stay open, not part of the story's AC):** on the delivery commit, run the scan once more and see that `keep-alive` is still enabled.

## Auto Run Result

Status: done (this spec's run). Story 7.4 stays `review` in `sprint-status.yaml`: one unused type alias, `KeywordsOutput`, sits in a locked prompt file, so «no dead code» is not fully met until the product owner allows the edit or Story 7.1 is recorded.

**Implemented:** full-history secret scan with a pinned gitleaks and `.gitleaks.toml` (no real secret found); unused declarations and re-exports removed; spine brought up to date with the tree («As built»); UX `.working/` archived and `gap_test/` moved to `docs/qa/`; `keep-alive` confirmed; follow-up review of 6.2 and 6.12 with two test faults fixed; record in `docs/qa/repository-cleanup.md`.

**Differences from the tasks above:** `KeywordsOutput` was removed and then restored (locked prompt file). Five more unused re-export lines than the Code Map listed were removed (`identity` and `match/core` entry points). `.gitleaks.toml` has ten exemptions: nine literals and one file hash, not «10 literals plus a file hash».

**Files changed**
- `.gitleaks.toml`, `docs/qa/repository-cleanup.md` -- new.
- `docs/qa/gaps-live-runs/2026-11-21/` -- the four files of `gap_test/`, unchanged; `docs/qa/gaps-live-runs/README.md` -- new.
- `_bmad-output/planning-artifacts/_archive/ux-JobAssistant-2026-11-09/` -- the 15 files of the UX `.working/`, unchanged, and a README.
- `ARCHITECTURE-SPINE.md`, both memlogs, `deferred-work.md`, `sprint-status.yaml`.
- `src/modules/**` contracts and `index.ts` files, `match/core/pulse-layout.ts`, `shared/core/answer-key.ts` -- dead declarations and export lines removed.
- Tests: `identity/server/cookie.test.ts` (compares the two header copies in use, since the third was removed), `identity/server/sessions.test.ts` (three interleave tests added), `test/fr19-privacy.test.ts` and `test/fr22-raw-rows.test.ts` (searches that could never match now also search the JSON-escaped form; one comment corrected).

**Review findings:** 26 -- high 0, medium 6, low 17, false 3. Patched and rejected entries with reasons are in the triage log; the deferred items are in the frontmatter. Patched at entry level: medium -- the privacy searches, the scan procedure's false pass; low -- QA record wording and omissions, two folder READMEs, one «As built» line.

**Follow-up review recommended:** true. Two medium entries were patched. Unverified: the changed privacy assertions and the rewritten scan procedure were read by no independent reviewer.

**Verification (2026-11-30)**
- `npm test` after the patches: exit 0; Biome 478 files, `tsc`, Vitest 166 files with 1970 passed and 2 expected failures, Playwright 412 passed.
- `npm run typecheck`, `npx biome check`: no error. `tsc --noEmit --noUnusedLocals --noUnusedParameters`: no error.
- gitleaks v8.30.0 before the story's commits: 63 findings without exemptions (32 without merge diffs), 0 with them. The scan of the committed branch is recorded in the QA document.
- Each new session test seen to fail with its branch removed; each strengthened search seen to catch a planted leak the old one missed. All 19 moved files have unchanged blob ids.
- Docker test not run: no path that requires it was touched; `ci` runs it on the pull request.

**Residual risks:** nothing scans later commits; `.gitleaks.toml` is not scanned by gitleaks; the dead-code and import-graph searches were one-off scripts; the scan recognises only what the default rules know.
