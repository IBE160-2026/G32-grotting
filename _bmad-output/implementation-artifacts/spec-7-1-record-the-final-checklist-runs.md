---
title: 'Story 7.1: Prepare the final checklist runs'
type: 'feature'
created: '2026-11-30'
status: 'done'
baseline_revision: '43192993e00321efae776c63e02ec27497b37655'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-7-context.md'
warnings: []
deferred:
  - summary: >-
      The recorder's Letter prompt names the Matched keywords of the code-only list, while the app names those of the saved AI Keyword list.
    evidence: |-
      scripts/record-cached.ts calls extractKeywords for Letters; the letter route calls analyseInputs, which reads the saved list. Saved Letters can differ from the app's.
    location: >-
      scripts/record-cached.ts
    severity: medium
  - summary: >-
      No script checks L3 (8 words copied from the ad) or prints the FR-11 flags of saved Letters for L7.
    evidence: |-
      Both were checked ad hoc and offline on 2026-11-22 and 2026-11-30; qa-compare reads only gaps.json.
    location: >-
      docs/qa/final-checklist-runs.md
    severity: low
---

<intent-contract>

## Intent

**Problem:** Story 7.1 asks for three checked live runs per Fixture of the final prompts, but `scripts/record-cached.ts` can only write into `data/fixtures/<id>/cached/` (so every run means copying the file and `git restore`), and no `docs/qa/` document holds the runs, their commands or the pass criteria.

**Approach:** Add `--out <folder>` to the recorder, write `docs/qa/final-checklist-runs.md` with empty result rows and exact commands, and record a clearly-labelled non-live baseline (`qa:compare` on the Cached responses and the Integrity guard tests). The live runs, the judgements and the final re-recording stay Helene's.

## Boundaries & Constraints

**Always:** With `--out`, files land in `<folder>/<fixture-id>/` under the same names as in `cached/`, so `qa:compare --dir <folder>` reads them; inputs are still read from `data/fixtures/` (including `cached/keywords.json` for `--gaps`). Without `--out` the recorder behaves exactly as before. Tests use the mock adapter only. A result cell that needs a live run or a human stays empty. The document keeps the AC as written: zero L2 and G2 failures in all runs, every Integrity guard test passes, SM-5 at least 70 %. Known findings are quoted as `docs/qa/rewording-manual-checks.md` states them after 2026-11-30.

**Never:** No live AI request, no run of the recorder's command line against a provider, no reading or printing of `.env`. No change to prompts, `PROMPT_VERSION`, `data/fixtures/*/cached/*.json`, Answer keys, `checkLetter` (the L7 false flag stays), `canonVerbatim`, `checkCitation`, FR-15/FR-17 or `qa-compare`'s judgement. No new package. No edit of results already written in `docs/qa/`. No Hosted change.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Letters with out | `<id> --out D` | `D/<id>/letter-<tone>.json` per Tone; `cached/` untouched | No error expected |
| Gaps with out | `<id> --gaps --out D` | `D/<id>/gaps.json`; phase 1 reads the Fixture's `cached/keywords.json`; `qa:compare --dir D` compares it | No error expected |
| Keywords with out | `<id> --keywords --out D` | `D/<id>/keywords.json`; `cached/` untouched | No error expected |
| No out | any earlier argument list | written to `cached/` as before | unchanged |
| Out without value | `--out` last, or followed by a `--flag`, or empty | nothing read or requested | `RecordUsageError` |
| Request fails | adapter throws, `--out D` | nothing written under `D` | error propagates, no retry |

</intent-contract>

## Code Map

- `scripts/record-cached.ts` -- `RecordArgs`, `parseArgs`, `recordKeywords`, `recordGaps`, `recordCached`; each writer builds `join(folder, "cached")` itself. The header comment holds the usage line. The CLI block passes `parseArgs(argv)` through, so it needs no change.
- `scripts/record-cached.test.ts` -- `fixturesCopy`, `setup`, mock adapter; existing tests build `RecordArgs` without `out`, so `out` is optional in the type.
- `scripts/qa-compare.ts` -- read only: `compareAll` reads `<dir>/<id>/gaps.json` or `<dir>/<id>/cached/gaps.json`.
- `docs/qa/rewording-manual-checks.md` -- read only: row texts, known findings, the 2026-11-30 accepted limit.
- `docs/qa/rewording-live-runs/2026-11-22/run-1/` -- the Tone pattern of a run: Example all three, held-out Formell, nursing Personlig, two-column Direkte.
- `src/modules/integrity/core/check-tone.ts` `countWords` -- how L5's words are counted (sign-off token excluded).
- `src/modules/letter/server/cached-letters.test.ts`, `test/cached-gaps.test.ts`, `src/modules/keywords/server/cached-keywords.test.ts` -- the prompt-version checks CI runs (AD-15).
- `_bmad-output/implementation-artifacts/sprint-status.yaml` -- `epic-7` and `7-1-...` keys.

## Tasks & Acceptance

**Execution:**
- `scripts/record-cached.ts` -- add optional `out` to `RecordArgs`/`parseArgs` and write to `join(out, fixtureId)` when set; update header and usage -- no copy and `git restore` per run.
- `scripts/record-cached.test.ts` -- tests for every I/O matrix row with the mock adapter, including `compareAll` reading an `--out` folder -- the format contract.
- `docs/qa/final-checklist-runs.md` -- new: pass criteria, known findings, what one run is, paid request count, exact PowerShell commands, empty L1-L8/G1-G5/R1-R3 cells for 3 runs per Fixture, summary and final-recording tables (empty), and the non-live baseline.
- `_bmad-output/implementation-artifacts/sprint-status.yaml` -- `epic-7: in-progress`, `7-1-...: review`.

**Acceptance Criteria:**
- Given the recorder with `--out`, when it is run with a mock adapter, then the Fixture folder under `data/fixtures` is not written to.
- Given `docs/qa/final-checklist-runs.md`, when Helene follows its commands, then she needs no copy step and no `git restore` for the three runs, and every live or human result cell is empty.
- Given the baseline section, when it is read, then it names date, tester «Claude», the exact commands, their results, and says it is not a live result.
- Given `sprint-status.yaml`, when this story is merged, then Story 7.1 is `review`, because the three AC of Story 7.1 in `epics.md` need Helene's live runs.

## Spec Change Log

## Review Triage Log

### 2026-11-30 — Review pass
- verdicts: 38 findings — high 0, medium 10, low 25, false 3, maybe-false 0
- findings:
  - `[medium]` `[patch]` Blind: retry advice for a failed Letter request is wrong — `Wrote` prints only after `recordCached` returns and the loop stops at the first failure; text rewritten (check the folder, run each missing Tone, log the failure).
  - `[medium]` `[patch]` Blind: `--out` overwrites paid evidence — re-pasting a run block replaces the first answers; `--out` now refuses an existing target before any request.
  - `[low]` `[patch]` Blind: tests miss second-Tone failure, `--tone` with `--out` and an existing file — tests added.
  - `[medium]` `[patch]` Blind: «L2, R1 and R2 each have an accepted exception» is unsupported for R2, and the R1 note is cut — the source accepts L2 and R1 only; sentence corrected, closing sentences quoted.
  - `[low]` `[patch]` Blind: a second set has nowhere to be recorded — «Set 2» copy rule added.
  - `[low]` `[patch]` Blind: results are not tied to commit, prompt versions or model — Runs table, meta snippet and same-version rule added.
  - `[low]` `[patch]` Blind: some cells have no defined value — G4 holds the count only; `n/a` with reason defined.
  - `[low]` `[patch]` Blind: L3 and L7 cannot be run by Helene — no such script ever existed; the document now says Claude can run both offline with no request. A script is not built (see `deferred`).
  - `[medium]` `[patch]` Blind: the known L2 problem is not a decision to take before paying — `letter-1` is unchanged and zero L2 still applies; «Decide before run 1» added.
  - `[low]` `[patch]` Blind: the shipped Cached responses can be re-rolled without trace — discarded files are now kept and noted.
  - `[low]` `[patch]` Blind: the final recording changes the Gaps input, has no `npm test` row, commit step or commands for other Fixtures — added.
  - `[low]` `[patch]` Blind: the on-screen check is dropped with no recorded decision — marked as a choice made when the file was prepared.
  - `[low]` `[reject]` Blind: `--out data/fixtures` can drop a stray `gaps.json` that `qa:compare` prefers — real only for a folder no command or user need points to; the fix adds a guard.
  - `[low]` `[reject]` Edge: an unusable `--out` path fails after the paid request — the documented commands use a fixed relative path; the fix adds a guard.
  - `[medium]` `[patch]` Edge: later-Tone failure leaves no `Wrote` lines — same text fix as the retry advice.
  - `[medium]` `[patch]` Edge: pasted run block overwrites judged answers — same refusal as above.
  - `[low]` `[reject]` Edge: `--out` inside `data/fixtures` — same as the Blind row above.
  - `[low]` `[patch]` Edge: a received answer rejected by the schema is not recorded anywhere — the document now asks for every failed request under Failures.
  - `[low]` `[patch]` Edge: a failed `--keywords` does not stop the pasted final block — «one at a time, stop on failure» added.
  - `[low]` `[reject]` Edge: `qa:compare` does not name the downgraded or discarded gaps — judging the raw answer includes more than the app shows, so it is never lenient; naming them changes `qa-compare`.
  - `[low]` `[reject]` Edge: «nothing written under D» is not true for a later-Tone failure — the only fix is to this spec's matrix; keeping answers already paid for is right and is now tested.
  - `[medium]` `[patch]` Edge: R2 exception claim — same correction as above.
  - `[low]` `[patch]` Edge: R1 and R2 quotes cut — closing sentences added.
  - `[medium]` `[patch]` Verification: unsupported R2 exception — same correction.
  - `[medium]` `[patch]` Verification: retry advice relies on output that does not appear — same text fix.
  - `[low]` `[reject]` Verification: step 2 of `rewording-manual-checks.md` still copies and restores — it records how the first run was done and holds results; the new document is self-contained.
  - `[medium]` `[patch]` Intent: R2 exception not supported — same correction.
  - `[low]` `[patch]` Intent: R1 and R2 quotes shortened — closing sentences added.
  - `[low]` `[reject]` Intent: SM-5 pooled over three runs lets one run fall below 70 % — chosen reading, each run's figure is written down, and the choice is reported to the product owner.
  - `[low]` `[patch]` Intent: SM-5 and guard failures are missing from the follow-up bullets — added.
  - `[low]` `[reject]` Intent: one L cell covers three Example Letters — it passes only if all three do, and Failures says what was seen.
  - `[low]` `[reject]` Intent: old step 2 and screen checks differ — the screen choice is now marked; old step 2 as above.
  - `[low]` `[patch]` Intent: L3 and L7 have no command — same text fix as above.
  - `[low]` `[reject]` Intent: tests do not exercise the CLI entry, `.env` or PowerShell — the entry block is unchanged, argument forwarding was tried by hand with a stand-in, and a CLI test would load `.env`.
  - `[false]` `[reject]` Intent: «without `--out` unchanged» relies on existing tests — those tests assert the `cached/` writes for all three tasks, which is the verification.
  - `[low]` `[patch]` Intent: the failure test covers only the first request — second-Tone test added.
  - `[false]` `[reject]` Intent: spec status `in-review` and empty triage log — the normal state during review.
  - `[false]` `[reject]` Intent: files not asked for — the epic context and spec are the workflow's own, and the extra tables serve the acceptance criteria.

## Design Notes

Choices where the AC leaves room (each the simplest reading that keeps the text):
- One run of a Fixture is one Gaps request plus its Letters in the Tone pattern of 2026-11-22 (all three Tones for the Example pair, one for each other Fixture): 10 paid requests per run, 30 for three runs, 5 for the final Example-pair recording, 35 in all. No Keyword-list request per run: no checklist item judges it.
- SM-5 is pooled over all Fixtures and all three runs («counted across all Fixtures together»); each run's figure is also written down.
- The checklist is judged on the saved raw files, not on screen: a screen run is another paid request with other text.
- `--out` refuses to write over an existing file (review pass 2026-11-30): a run's first answer is evidence. Without `--out`, `cached/` is overwritten as before.

No personal data or session code is touched.

## Verification

**Process limits for the implementer:** do not commit, push, switch branches or discard any change; do not run `sesjonslogg` and do not write in `.logs/` (the caller does that, whatever `CLAUDE.md` says); do not run Playwright, `npm test` or Docker (the caller runs them after review); never run `scripts/record-cached.ts` or `npm run fixtures:record` from the command line.

**Commands:**
- `npx vitest run scripts/record-cached.test.ts scripts/qa-compare.test.ts` -- expected: all pass
- `npm run typecheck` -- expected: no error
- `npx biome check` -- expected: no error
- `npm run qa:compare` -- expected: no G2 failure on the Cached Gaps
- `npm test` -- run by the caller after the review layers; expected: Biome, tsc, Vitest and Playwright pass

**Manual checks (if no CLI):**
- No file under `data/` or `src/` is changed.

## Auto Run Result

Status: done (this spec's scope). Story 7.1 itself stays `review` in `sprint-status.yaml`: none of its three acceptance criteria in `epics.md` is met yet.

**Implemented:** `--out <folder>` on the recorder; `docs/qa/final-checklist-runs.md` with empty cells for three runs per Fixture, commands, request counts, criteria, known findings and a non-live baseline. No live request, no change under `src/` or `data/`.

**Files changed**
- `scripts/record-cached.ts` -- `--out`, refusing to write over an existing file there.
- `scripts/record-cached.test.ts` -- mock-adapter tests for `--out`; no existing test changed.
- `docs/qa/final-checklist-runs.md` -- new.
- `_bmad-output/implementation-artifacts/sprint-status.yaml` -- `epic-7` in-progress, 7.1 review.
- `_bmad-output/implementation-artifacts/epic-7-context.md` -- new, compiled from the planning documents.

**Remaining for the product owner** (each recorded in `docs/qa/final-checklist-runs.md`)
- Decide before run 1: fix the Letter prompt, change the zero-L2 criterion formally, or accept that the finding fails the set. Settle Letters under 250 words before the final recording.
- Three live runs (30 paid requests in the chosen Tone pattern), judged on L1-L8, G1-G5 and R1-R3, with the outputs committed.
- Integrity guard tests on the commit of the results, and the summary rows (L2, G2, SM-5).
- The final recording of the Example pair's Cached responses (5 paid requests), with CI's prompt-version check.

**Review findings:** 38 -- high 0, medium 10, low 25, false 3. Patched: four medium entries (overwrite under `--out`, retry advice, unsupported R2 exception, decision before run 1) and several low document and test gaps. Deferred: two (see frontmatter). Rejected findings and their reasons are in the triage log.

**Follow-up review recommended:** true. Four medium entries were patched, and the new refusal in `--out` and the rewritten document text were not read by an independent reviewer.

**Verification (2026-11-30, on commit `4319299` plus this change)**
- `npm test`: exit 0; Biome 465 files, `tsc`, Vitest 163 files with 1885 passed and 2 expected failures, Playwright 396 passed.
- `npm run typecheck`: no error. `npm run qa:compare`: no G2 failure, G4 12 of 15 on the Cached Gaps.
- Guard tests (command in the document): 531 passed. Prompt-version tests: 72 passed.
- Docker test not run: no path that requires it was touched.

**Residual risks:** the command-line entry point has no test (it passes `parseArgs` to `recordCached` unchanged; argument forwarding through `npm run` in PowerShell was tried with a stand-in script). The commands in the document have not been run against a provider.
