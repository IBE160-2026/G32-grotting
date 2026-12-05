---
title: 'Story 7.5: Match every planning document to the delivered app'
type: 'chore'
created: '2026-12-05'
status: 'done'
baseline_revision: '473a1a2d7b0a6425aa688bcc2dfaa37aa2818c6f'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
warnings: ['oversized']
deferred: []
---

<intent-contract>

## Intent

**Problem:** The PRD, its addendum, the UX documents, the architecture spine, `docs/architecture.md` and `epics.md` still describe a plan that changed: a Hosted version with live AI and deploys of `main`, a database in Frankfurt, an encrypted «keyword lists» field, a zero-L2 criterion, strings and layouts that were built differently, architecture rules the code does not follow. `docs/qa/` has no index of AI-steering examples, no list of bugs found in AI-generated code and no live-run evidence.

**Approach:** Compare each document with the code and the records, and change the documents, never the code. Apply Helene's written choices. Where she has not chosen, leave the text or mark it «open». Add the two evidence documents, with every link checked, and a place for the live-run evidence that is hers. Check the frozen Hosted version by reading, and scan the full history again.

Story AC: (1) every assumption and open question is closed or resolved, every cut and the FR-5b outcome are logged in PRD §11 with the criteria they leave undelivered, and each change is committed with a message naming the changed IDs; (2) `docs/qa/` holds the index of AI-steering examples linked to session logs and commits, the bugs found in AI-generated code and how each was fixed, and screenshots or a short recording of one live run; (3) the final commit on `main`: Hosted (the frozen skeleton, D23) answers at its URL, the Access code is ready to hand over (never committed), `keep-alive` keeps the database awake.

## Boundaries & Constraints

**Always:**
- Documents follow the code. A fact is checked in code or in a record before it is written.
- Helene's choices (2026-11-30, 2026-12-01 and, for `maxWorkers`, 2026-12-05) are applied as written: FR-22 reworded, CV-entry boundary an accepted limit, zero-L2 changed formally with the three findings named (only those are excepted; new L2 findings fail), L7 flag accepted, no other cut, no lecturer question, `KeywordsOutput` removed after 7.1, `maxWorkers` of four kept.
- A `docs/qa/` result names the date, tester «Claude», what was run and what it does not cover. A row needing a person stays empty. Nothing is marked as run, passed or seen by a person when it was not.
- Every link in the evidence documents is checked. Every commit message of this story names the changed IDs.

**Never:** No change to code, prompts, `PROMPT_VERSION`, `data/fixtures/**`, Answer keys, `package.json`, the lockfile, `Dockerfile`, `compose.yaml`, `drizzle/`, scripts or workflows. No edit of `brief.md` or the brief addendum (the approved proposal), `.logs/`, the retrospectives, earlier specs or recorded QA results. No decision on the 232-word Letter (L5), on whether a repeated «stakeholders» is an R1 failure, or on anything else Helene has not written. No Hosted change, no live AI request, no key, no Access code.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Helene wrote a choice | FR-22, L2, CV-entry, L7, maxWorkers | The document says it, with the date and the IDs (D26 to D29, FR-22) | n/a |
| Helene wrote no choice | L5 (232 words), a repeated R1, the NFR-10 commit and test-name bullets, the held-out key with no must-never-suggest keyword | Text left as written, or marked «open» in PRD §11 «Open at delivery» | The report lists a proposed wording; nothing is decided |
| A doc and the code disagree | UX string, AD rule, FR text | The document is changed to the code | If the code looks wrong, report it; do not change it |
| A recorded result is stale | `rewording-manual-checks.md` header and step 2 | Procedure and header text corrected; result cells untouched | n/a |

</intent-contract>

## Code Map

Five read-only audits ran on 2026-12-05 (PRD and addendum; UX; architecture; epics; AI-steering and bug evidence). Their findings, verified against code where marked:

- PRD `prd.md` -- Hosted text (§0, UJ-3, §5.1, §5.2, FR-30, FR-31, §9.3, SM-4, §13, §14 #15); FR-22; D26 to D29 and «Open at delivery» in §11; FR-5, FR-9, FR-10, FR-15, FR-24, FR-25 wording; OQ3, OQ5, OQ6, OQ8. `addendum.md`: ESCO, request count, scrypt, region, lecturer questions, §6.2 evidence. `PRODUCT.md`: stale statements. Checked: `config.ts:205-243` (flags on Hosted), `vercel.json`, `time.ts` (Oslo midnight), `messages.nb.ts:29-70` (notice names OpenRouter and the host), `data/vocabulary/nb.json` (no «stakeholder»).
- UX `EXPERIENCE.md`, `DESIGN.md` -- about 60 differences from `messages.nb.ts` and the `ui` folders (strings, accessible names, error page, «Ikke lagret», letter check, «Feil»/«Sjekk» strips, layouts, no container query, file-picker 2.5.3 deviation).
- Spine `ARCHITECTURE-SPINE.md` -- AD-1 (`server-only` exceptions; `crypto.ts` has the line; `db:generate` needs the react-server condition), AD-3, AD-4, AD-7 (`saved-contracts.ts` cycle, status codes), AD-8, AD-9 (Ireland; no migration enables RLS), AD-10 (`local_meta`), AD-12, AD-14 (`checkTone` only in tests), AD-15, AD-17 (CI uses `bake-action`), diagrams, route inventory, stack (`ai` 7.0.176, `docx` 9.16.0, OpenRouter provider), deployment, Deferred. `docs/architecture.md`: §7 (frozen), Frankfurt, stored data, scripts.
- `epics.md` -- inventory lines for FR-22, FR-30, FR-31, Vercel, CI, operations, AD-1, AD-14, the UX-DRs for the no-copy note and register names; Stories 1.2, 1.7, 3.3, 3.6, 3.12, 5.4, 6.8, 6.9, 6.12, 7.1, 7.5.
- `docs/qa/` -- `rewording-manual-checks.md` (step 2 and header), `final-checklist-runs.md` (L2 criterion, «Decide before run 1»), `clean-machine-dry-run.md` (`maxWorkers`); new `ai-steering-examples.md`, `bugs-in-ai-generated-code.md`, `live-run-evidence.md`.
- Not edited: `ai-provider-terms.md:64` says the hosts' terms are still to do while `ai-notice-manual-checks.md` row 1 says Helene read them (recorded results); `brief.md`; the brief addendum (it has unsourced figures and «early December»).

## Tasks & Acceptance

**Execution:**
- `prd.md`, `addendum.md`, `PRODUCT.md` -- apply Helene's choices and the as-built facts; add D26 to D29 and «Open at delivery»; close OQ5 and OQ8 as delivered; correct §14 #15 -- AC 1
- `EXPERIENCE.md`, `DESIGN.md` -- correct strings, names, states, layouts to the code -- AC 1
- `ARCHITECTURE-SPINE.md`, `docs/architecture.md` -- fold «As built» into the rules; Ireland; frozen Hosted -- AC 1, AC 3
- `epics.md` -- as-built notes; the Story 7.1 L2 criterion; Story 7.5 third AC -- AC 1, AC 3
- `final-checklist-runs.md`, `rewording-manual-checks.md`, `clean-machine-dry-run.md` -- the L2 choice; step 2 with `--out`; the stale header; the `maxWorkers` choice -- AC 1
- `docs/qa/ai-steering-examples.md`, `bugs-in-ai-generated-code.md`, `live-run-evidence.md` -- the evidence, links checked -- AC 2
- `sprint-status.yaml` -- action items 17, 21, 27, 28 `done`; `7-5` `review` -- AC 1
- `.memlog.md` of the PRD, the spine and the UX; `deferred-work.md` -- entries naming the IDs -- AC 1
- `docs/qa/hosted-deployment.md` -- two dated rows (2026-12-05, Claude, read-only) for the Hosted answer and `keep-alive` -- AC 3
- `docs/qa/repository-cleanup.md` -- the recorded results of Story 7.4 are not edited; a new section 7 records the scan run again on this story's committed branch (commands A to C), after the commits -- AC 3

**Acceptance Criteria:**
- Given the PRD, when §11 is read, then it holds D26 (L2), D27 (R1 and the 3 December point, no cut), D28 (L7), D29 (CV entry), the FR-5b outcome (D24, with the as-built note) and the Hosted freeze (D23, as-built note), and an «Open at delivery» list.
- Given FR-22 and `epics.md` and the spine, when they are read, then the keyword list of an Application is the `analysis` column and the shared `keyword_lists` table is plain by design.
- Given a link in the three new `docs/qa/` documents, when it is followed, then the file exists, the commit resolves and is an ancestor of the commit the page was written on, and a cited line number is within the file.
- Given a document, when a statement about code is compared with the code, then they agree, or the text says «open».
- Given Hosted, when `/` and `/api/health` are read (GET only), then `/` answers 307 to `/tilgang` and `/api/health` answers 200 with `hosted: true`.
- Given the full history, when gitleaks v8.30.0 runs as in `docs/qa/repository-cleanup.md` (commands A to C), then it reports no leaks and the commit count equals `git rev-list --all --count`.

## Spec Change Log

## Review Triage Log

### 2026-12-05 — Review pass
- verdicts: 30 findings — high 0, medium 4, low 18, false 8, maybe-false 0 (Blind Hunter 15 rows, Edge Case Hunter 8, Verification Gap none (one row records that), Intent Alignment six descriptive divergences; 19 patched, 11 rejected, none deferred)
- findings:
  - `[low]` `[patch]` Blind: `epics.md` inventory lines still carried the old import edges, client-component list, Hosted startup rule, notice version, Cached files per Fixture and CI wording — each line got an «as built» note (same root cause as the Edge finding on the inventory lines).
  - `[low]` `[patch]` Blind: `docs/architecture.md` Cost paragraph said two requests and «to be recomputed when Story 3.11…», and the pull-request row said a story is merged only when CI passes — rewritten to three requests, no recomputation claimed, and a convention.
  - `[medium]` `[patch]` Blind: `EXPERIENCE.md` Tilgangskode row and the «Access required» state said the code moves into «Registrer deg» — both now say that accounts stay off on Hosted, so `/tilgang` remains the gate.
  - `[low]` `[patch]` Blind: `DESIGN.md` Code strip prose still named «Regnet ut av kode» (also an Edge finding) — replaced by the labels the app uses.
  - `[low]` `[patch]` Blind: the last baseline paragraph of `rewording-manual-checks.md` said the rows «stay ikke kjørt» — says now that they did at that time and were filled in on 2026-11-22 and 2026-11-30.
  - `[low]` `[reject]` Blind: D27, SM-3 and final-checklist-runs disagree about R1 — this is the one point left open on purpose (Helene's L2 choice does not cover R1); it is marked «Open (Helene)» in three places and listed under «Open at delivery». Resolving it would be a decision of hers.
  - `[medium]` `[patch]` Blind (and Edge): «Open at delivery» lacked the empty held-out must-never-suggest list, the notice that names only the Letter, and the disagreement between `ai-provider-terms.md` and `ai-notice-manual-checks.md`, and NFR-10 had a second list with the same name — all now in the §11 list; NFR-10 keeps a pointer.
  - `[low]` `[patch]` Blind: `PRODUCT.md` used «fallback» for both paths — reworded.
  - `[low]` `[reject]` Blind: the spec says in-review while the Auto Run Result says in-progress, the logs are empty, and sprint-status and `repository-cleanup.md` section 7 are not in the diff — the diff was cut mid-run on purpose (the review runs before the final steps); `7-5` is `review` in `sprint-status.yaml` now, section 7 is written after the scan, and the Auto Run Result is written at the end.
  - `[low]` `[patch]` Blind: `live-run-evidence.md` pointed to a missing folder `docs/qa/final-live-runs/` and a README heading that does not exist — says that the folder is created with the Story 7.1 runs, and names the real README heading.
  - `[low]` `[patch]` Blind: provenance of «wording reviewed 2026-11-10» and of Helene's L2 choice «in the chat» — now cites `issues.md` (the wording review is marked done there) and `issues.md` lines 388 and 390 with log 924, line 38.
  - `[low]` `[patch]` Blind: `TEST_MODE=true` is a startup error on Hosted, yet Hosted «runs in Test mode» — the spine and `epics.md` now say that `testMode` is derived (no AI key) and `TEST_MODE=true` is the environment flag Hosted refuses.
  - `[false]` `[reject]` Blind: the README is not checked for the CV-entry limit, the Hosted note or the «live AI» section — checked: README lines 116 to 127 list the CV-entry limit under «Accepted limits», line 114 holds the Hosted note and line 84 the live-AI section; only the heading name in `live-run-evidence.md` was wrong (patched above).
  - `[low]` `[patch]` Blind: the spine's «As built» list duplicates the rewritten rules — the intro now says the rule wins where they disagree.
  - `[low]` `[patch]` Blind: the evidence documents are Claude-written from Claude-written logs and say nothing of Helene's review — both have a status line and an open «Reviewed by Helene» row.
  - `[medium]` `[patch]` Edge: `sprint-status.yaml` `7-5` stayed `backlog` — set to `review`, with `last_updated`.
  - `[low]` `[patch]` Edge: `repository-cleanup.md` section 7 (the rescan) is missing — written after the commits, because gitleaks scans history (see Verification).
  - `[low]` `[patch]` Edge: `epics.md` UX-DR3 still described a container query on the app bar — now says it was planned and not built.
  - `[medium]` `[patch]` Edge: `epics.md` Story 1.7 still gave `eu-central-1` as the Given — now says it was built in `eu-west-1`.
  - `[low]` `[patch]` Edge: same root cause as the first Blind row (inventory lines AD-1, AD-2, AD-3, AD-4, AD-15) — patched together.
  - `[low]` `[patch]` Edge: same root cause as the `DESIGN.md` Blind row.
  - `[false]` `[reject]` Edge: «four workers» is wrong because `maxWorkers` is CPUs minus one up to four — the text says «at most four»; on five or more CPUs that is four, and the dry-run record already says so (`clean-machine-dry-run.md`, section 5, the 7.3 spec).
  - `[low]` `[patch]` Edge: the NFR-10 open-items paragraph sat between the bullets and **Verify:** — moved into §11 (same patch as the «Open at delivery» row).
  - `[false]` `[reject]` Verification Gap: no finding. The diff holds documents and status flips only; no deterministic behaviour changed.
  - `[false]` `[reject]` Intent: the Access code, the delivery-commit scan and the `keep-alive` row are Helene's manual checks and not in the story AC — by design: they need a person and are listed in the spec and the report.
  - `[false]` `[reject]` Intent: «closed or resolved» is met as «closed or marked open» for OQ3, NFR-10, SM-1, L5, R1 and the held-out key — by design: Helene wrote that no other choice is hers to take here, and the text says «open» where she has not decided.
  - `[false]` `[reject]` Intent: AC 2's live-run screenshot is an empty tracking file — by design: a live run needs her key; `live-run-evidence.md` says «not made» and the marking rules forbid claiming it.
  - `[false]` `[reject]` Intent: AC 3 is read at the final commit but the evidence is dated 2026-12-05 — the rows say what they do not cover, and the final-commit re-check is listed for Helene; no commit made later can be checked now.
  - `[false]` `[reject]` Intent: commit messages cannot be seen in the diff — each commit of this story names the changed IDs (checked in the pull request); the diff cannot show that, and that is not a defect of it.
  - `[low]` `[reject]` Intent: the story's own AC text was edited in `epics.md` — the AC text of Story 7.5 itself got only «as built» notes and the third AC was rewritten to the frozen Hosted version, as the task and D23 require; leaving a deploy AC would claim something false.

## Design Notes

Choices (the simplest reading that keeps the AC text):
- «Closed or resolved» for Open questions 5 and 8: Helene wrote that no question to the lecturer is added, so both are closed as delivered with the facts (Test mode for the README run, no AI on Hosted, tests use the cached and mock adapters). They are not marked as answered by the lecturer.
- «Every cut … logged»: only cut 0 was taken (D23). D27 to D29 are accepted limits and are labelled so; Helene wrote «no other cuts in §11».
- The named L2 findings are excepted for the same claim in the same Fixture and Tone (the narrowest reading of «only the named findings»). A repeated R1 «stakeholders» is left as an R1 failure and marked open, because her L2 choice does not cover R1.
- The architecture rules are rewritten to say what was built (AD-1 `server-only`, AD-14 `checkTone`), as the task says: documents follow code. Changing the code was not considered.
- PRD edits are kept to what the code and records show; where a requirement is not met as written (NFR-10 commit messages and test names, SM-1 live per Fixture, the held-out key, L5) the text stays and the gap is under «Open at delivery».
- The brief and its addendum are not touched. The PRD addendum is the «brief-tillegget» that was compared.
- The PRD and spine memlogs get entries U26 and a change entry; older log lines are not edited.

Personal data and sessions (answered before writing, although only documents change; the facts are those of Story 7.4 and were re-read in `schema.ts` files and `test/fr22-raw-rows.test.ts`):
- Encrypted in the database: `profiles.name`, `profiles.cv_text`, `applications.job`, `analysis` (its keyword list and Evidence), `gaps`, `letter`, `letter_check`.
- Plain: ids, lower-cased email, timestamps, `match_score`, `seq`, revs, `fingerprint`, counters, `ai_notice_version`, `cv_saved_at`, the session token hash, `keyword_lists` (words found in an ad, saved under its hash, no Student id); passwords only as scrypt hashes.
- Logs: error code, error name, route; AI task, model, token counts, duration. Browser: `sessionStorage` `ja.session.v1`; cookie `ja_sid` is httpOnly.
- Back after logout: Student pages are `no-store` (`e2e/student-pages-cache.spec.ts`).
- PRD wording against architecture: FR-22 now says «the keyword list of each Application (the `analysis` column)» and names the shared table as plain by design.

## Verification

**Process limits for the implementer:** no code change; no `git add -A` or `git add .`; no Hosted change; no live AI; no `.logs/` write; `sprint-status.yaml` in the same pull request; Docker test and Playwright after all four review layers have returned.

**Commands:**
- `npm run typecheck` and `npx biome check` -- expected: no error (documents only)
- `npm test` -- run after the review layers; expected: exit 0
- `python` link check of the new `docs/qa/` documents (scratch script) -- expected: 0 problems
- `curl` GET of `/` and `/api/health` on the Hosted URL -- expected: 307 to `/tilgang`; 200 `hosted: true`
- gitleaks as in `docs/qa/repository-cleanup.md`, commands A to C, after the fetch and the shallow check -- expected: no leaks found, `commits scanned` equals the count
- `docker compose run --rm --build test` -- not required (no listed path is touched); `ci` runs it

**Manual checks (Helene, stay open, not part of the story's AC):** screenshots or a recording of one live run (`docs/qa/live-run-evidence.md`); the Access code ready to hand over with the submission; the scan and the `keep-alive` row of `repository-cleanup.md` on the delivery commit; the open items under «Open at delivery» in PRD §11.

## Auto Run Result

Status: done (this spec's run). `sprint-status.yaml` has `7-5` at `review`: the live-run screenshots or recording (AC 2), the Access code and the delivery-commit checks (AC 3) are Helene's and are open, and the «Open at delivery» list in PRD §11 holds points she has not decided.

**Implemented:** the PRD, its addendum, `PRODUCT.md`, `EXPERIENCE.md`, `DESIGN.md`, the architecture spine, `docs/architecture.md` and `epics.md` matched to the delivered app, with Helene's choices applied (FR-22, the three L2 findings as D26, R1 and the 3 December point as D27, the L7 flag as D28, the CV-entry boundary as D29, `maxWorkers` of four kept, no lecturer question); `docs/qa/` got the AI-steering index (17 examples), the list of bugs in AI-generated code (22 rows) and a live-run placeholder; the Hosted version was read (two GET requests) and `keep-alive` checked; the secret scan was run again (490 commits, no leaks found).

**Files changed:** `prd.md`, `addendum.md`, `PRODUCT.md`, the memlogs of the PRD, the spine and the UX, `EXPERIENCE.md`, `DESIGN.md`, `ARCHITECTURE-SPINE.md`, `docs/architecture.md`, `epics.md`, `README.md` (one sentence with two links), `deferred-work.md`, `sprint-status.yaml`; in `docs/qa/`: `final-checklist-runs.md`, `rewording-manual-checks.md` (step 2, the header and a baseline note; no result cell), `clean-machine-dry-run.md`, `hosted-deployment.md` (two rows), `repository-cleanup.md` (new section 7); new: `ai-steering-examples.md`, `bugs-in-ai-generated-code.md`, `live-run-evidence.md` and this spec. No code, test, prompt, fixture, package file, workflow or Hosted setting was changed. No test was changed, and no file was deleted or moved.

**Differences from the plan above:**
- The implementation was done in the main thread, not by an implementation subagent: the five audits (subagents) ran first and the edits were interleaved with checking the code. The four review layers ran as subagents.
- The subagents the platform started ran in the background, not synchronously; the run waited for each before going on.
- Open questions 5 and 8 are closed «as delivered», on Helene's choice that no lecturer question is added; they are not marked as answered by the lecturer.
- The first set of audit agents was interrupted by the five-hour limit and was started again (2026-12-05); nothing from the interrupted run was used.

**Review findings:** 30 rows — high 0, medium 4, low 18, false 8. Patched 19 (medium: the Tilgangskode text of `EXPERIENCE.md`, the incomplete «Open at delivery» list, `sprint-status.yaml` `7-5`, the Story 1.7 region), rejected 11 with reasons in the Review Triage Log, deferred none.

**Follow-up review recommended:** true. Four medium entries were patched, and the rewritten documents were not read again by an independent reviewer after the patches. The unverified risk is a statement about code in the UX spines or the architecture rules (about 100 changed lines) that the audits read against the code once and no second reader checked.

**Verification (2026-12-05):**
- `npx biome check` (478 files) and `npm run typecheck`: no error, run after the patches.
- `npm test` was started after the review layers returned. Biome, `tsc` and Vitest passed (166 files, 1971 tests passed, 2 expected failures). The run was then **stopped by the system for lack of memory** during Playwright (52 browser tests passed, then «Target crashed»; no assertion failure). It was not started again, by the system's instruction; `ci` on the pull request is the evidence for Playwright and the Docker test. No path that requires `docker compose run --rm --build test` was touched.
- Link check of the three new `docs/qa/` documents (scratch script): every file exists, every commit resolves and is an ancestor of HEAD, cited lines are inside their files: 0 problems.
- Hosted, read only, 2026-12-05: `GET /` 307 to `/tilgang`; `GET /api/health` 200 `{"ok":true,"data":{"hosted":true}}`. `keep-alive` active, latest run succeeded.
- gitleaks v8.30.0, commands A to C of `docs/qa/repository-cleanup.md` section 1 after the fetch and the shallow check: 490 commits (equal to `git rev-list --all --count`), no leaks found; B 371 commits, C about 171 KB, no leaks found. Recorded in section 7.

**Residual risks:** the audits and edits state facts about code that no test checks; the Playwright and Docker evidence comes from `ci`; the evidence documents are Claude's reading of Claude's logs and are not yet read by Helene; the open points listed under «Open at delivery» in PRD §11 remain.
