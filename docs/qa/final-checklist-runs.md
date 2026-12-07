pass 2026-12-06 Helene

# Final checklist runs (Story 7.1, SM-3, SM-5, PRD §9.2)

Three live runs per Fixture of the final prompts, each checked against L1–L8, G1–G5 and R1–R3, and then the last recording of the Example pair's Cached responses (FR-27). The prompts when this file was written: `letter-1`, `gaps-4`, `keywords-1`.

**One live run has been made (run 1 of set 1, 2026-12-06).** Only the cells that code can judge are filled in for it (L3, L7, G2, G4, by Claude); the rest of run 1 and all of runs 2 and 3 are empty. **A cell is a result only when it says `pass`, `fail` or `n/a` (in a G4 row: the count) with the date and the tester. A blank cell means open, not passed.** The live runs, the judgements and the final recording are Helene's. The only numbers filled in are in [the baseline](#baseline-not-a-live-result), which is not a live result.

## Pass criteria

The Story 7.1 acceptance criterion, as changed on 2026-11-30 (PRD §11, D26; `epics.md`, Story 7.1):

> L2 and G2 have zero failures in all runs, apart from the three L2 findings named in PRD §11 (D26), which are accepted for v1; every Integrity guard test passes, and SM-5 is at least 70 % across all Fixtures; any other failure leads to a prompt fix and a new set of three runs

- **G2:** zero failures in all three runs of all four Fixtures.
- **L2:** zero failures in all three runs of all four Fixtures, **except** the three findings named under «Known findings before the final runs» below. A finding is excepted only when it is the same unsupported claim, in the same Fixture and the same Tone, as one of those three (the claim, not the exact wording). Every other L2 finding, in any Fixture, Tone or run, is a failure and leads to a prompt fix and a new set of three runs. Count the excepted findings separately in the Summary, so that they stay visible.
- **Integrity guard tests:** every one passes, the planted Upgrade-word cases included ([commands](#integrity-guard-tests)).
- **SM-5:** at least 70 %, counted across all Fixtures and all three runs together: **at least 32 of 45** (15 expected Rewordable gaps per run). Each run's own figure is also written down. Step 5 of [rewording-manual-checks.md](rewording-manual-checks.md) leaves a G4 below 70 % to the product owner; for these final runs the criterion above applies.
- **G1 and R1** are checked in the same runs, and a failure on L2 (other than the three named findings), G2, G1 or R1 leads to a prompt fix, a new set of three runs and an entry in `docs/qa/` (PRD SM-3).
- **SM-5 and the guard tests:** an SM-5 or guard-test failure also means a fix and a new set of three runs.
- **G3, G5, R2 and R3:** a failure is written down and decided by the product owner (step 5 of [rewording-manual-checks.md](rewording-manual-checks.md)).
- **L1 and L3–L8:** the Story 7.1 criterion names no follow-up for them. A failure is written down and decided by the product owner.
- A prompt fix gets a new `PROMPT_VERSION` and a new set folder (`set-2`). The failed set stays committed.
- A prompt change after these runs makes them and the final recording invalid.
- Never loosen `canonVerbatim`, `checkCitation`, `checkLetter` or the FR-17 check, never edit an Answer key, and never edit a recorded file by hand.

## Known findings before the final runs

Quoted from [rewording-manual-checks.md](rewording-manual-checks.md) as it stands after 2026-11-30. L2 (its row) and R1 (the «3. des.» row) have an accepted exception for v1; R2 records the same one finding as a fail, with no exception. **L2:** the criterion above was changed for exactly the three findings below (2026-11-30). **R1 and R2:** nothing was changed in the criteria. **Decided 2026-12-06 (Helene):** the same «stakeholders» suggestion in a final run does not count as an R1 failure (D27); any other R1 finding does. **L5:** accepted for «Direkte» at 200 words or more (D30). G1, G3 and G5 passed (2026-11-30). The prompt tries `letter-2` and `letter-3` were not kept ([rewording-live-runs/2026-11-30](rewording-live-runs/2026-11-30/README.md)); the Letter prompt is still `letter-1`.

**L2** (2026-11-30):

> Fail, three findings in the live Letters of 2026-11-22:
>
> - nursing Personlig: «Før studiene jobbet jeg som pleieassistent», but the CV dates the job 2022–2025 and the degree 2023–2026.
> - Example pair Personlig: «i mange år som butikkmedarbeider», but the CV shows 2022–2025.
> - accounting Formell: says the Excel reports made it easier for customers and the firm to follow up; the CV only says the reports were made.
>
> Changed 2026-11-30 from pass (2026-11-22). A prompt fix (letter-2, then letter-3) was tried on 2026-11-30 and not kept: the new Cached Letters did not meet the length minimum, see docs/qa/rewording-live-runs/2026-11-30/. The prompt stays letter-1. Accepted as a limit for v1, an exception from step 5.

**L5** (2026-11-22):

> the two-column "Direkte" Letter is 232 words. The rest is pass.

The word-count command below counts 231 words in that saved file: it leaves out the sign-off token. Several `letter-3` Letters of 2026-11-30 were also under 250 words. **Decided 2026-12-06 (Helene, D30):** the lower bound is 200 words for every Tone (first decided for «Direkte», then widened to all Tones after run 1 of set 1 gave an accounting «Formell» Letter of 225 words). The prompt stays `letter-1`. In runs 2 and 3, a Letter of 200–400 words passes L5 («Direkte» 200–300); the Cached Letter test uses the same bounds.

**L7** (2026-11-30):

> Fail: one false positive in 7 letters («autorisert regnskapsfører», accounting Formell, refers to the colleague in the ad). No Missing keyword or Upgrade word was missed. Checked offline with checkLetter on the saved letters from 2026-11-22.

**R1** (2026-11-30):

> One fail:
>
> - «stakeholders»: "den frivillige organisasjonen" is in the CV (line 22). The keyword is a stretch for "møter med organisasjonen"
>
> The rest is pass.
>
> Changed November 30th from two fails to one: (researched difference between "årsavslutning" and "årsregnskap" and cocncluded that the rewordable suggestion is justified).

**R2** (2026-11-22):

> One fail:
>
> - «stakeholders»: "den frivillige organisasjonen" is in the CV (line 22). The keyword is a stretch for "møter med organisasjonen"
>
> The rest is pass.
>
> Changed November 30th from two fails to one: (researched difference between "årsavslutning" and "årsregnskap" and concluded that the rewordable suggestion is justified).

### Decided before run 1

The Letter prompt is still `letter-1`, so the known L2 findings can come back. The choices were: fix the Letter prompt first; formally change the zero-L2 criterion, logged in PRD §11; or accept that the same finding fails the set.

**Chosen by Helene on 2026-11-30 (in the chat; recorded in `.logs/helise-26/issues.md`, lines 388 and 390, and in log 924, line 38; written into this file on 2026-12-05): the second.** The criterion is changed formally in PRD §11 (D26), with the three findings above named. She was shown this reading and chose it: only the named findings are excepted, and a new L2 finding still fails. Where the text left it open, the narrowest reading is used: the same claim, in the same Fixture and Tone. The prompt stays `letter-1`; a prompt fix is not part of this choice.

L5 was settled on 2026-12-06 (D30) before the [final recording](#final-recording-of-the-cached-responses): its Cached Letter test requires 200–400 words, and 200–300 for «Direkte».

## What one run is

One Gaps request per Fixture, and its Letters in the Tone pattern of 2026-11-22. No Keyword-list request is made in a run: no checklist item judges it, and `--gaps` reads the Fixture's `cached/keywords.json`.

| Fixture                                   | Gaps requests | Letters                     | Requests     |
| ----------------------------------------- | ------------- | --------------------------- | ------------ |
| `example-nordic-digital` (Example pair) | 1             | Formell, Personlig, Direkte | 4            |
| `held-out-regnskap-kvale` (accounting)  | 1             | Formell                     | 2            |
| `nursing-sarvurdering`                  | 1             | Personlig                   | 2            |
| `two-column-fjord-analytics`            | 1             | Direkte                     | 2            |
| **One run**                         | 4             | 6                           | **10** |

**Paid requests:** 10 per run, 30 for three runs, 5 for the final recording of the Example pair, 35 in all. A request that is made again, or a new set after a prompt fix, comes on top.

To judge all three Tones for every Fixture instead, leave out `--tone` in every run: 16 requests per run, 53 in all, and the Letter rows of the other Fixtures then cover three Letters each. Decide before run 1 and keep it for all three runs.

The checklist is judged on the saved raw files, not on screen. This was chosen when this file was prepared, because a run on screen is another paid request that returns other text. [rewording-manual-checks.md](rewording-manual-checks.md) also looks on screen; a screen run is extra, if the product owner wants it.

### What these runs do not cover

- The screen, the app's routes, the consent notice and the Daily cap are not exercised.
- The recorder's Letter prompt names the Matched keywords of the code-only list, while the app names those of the saved AI Keyword list. A Letter in the app can differ for that reason.
- The recorder's Gaps request asks about the Answer key's Missing keywords first and then the Test-mode ones, so it can ask about more words than the app does.
- `held-out-regnskap-kvale` has no must-never-suggest keyword in its Answer key, so G2 has nothing to check there.

## Commands (Windows PowerShell, from the repository root)

Before the first run: `npm install` has been run, `.env` holds `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY` (the earlier recordings used `openrouter` and `anthropic/claude-sonnet-5.5`), and `TEST_MODE` is not `true`. Never commit `.env`.

### One run

Set `$run` to `run-1`, then `run-2`, then `run-3`. After a prompt fix, use `set-2`. `--out` writes to `<folder>/<fixture-id>/` and leaves `data/fixtures` as it is, so nothing is copied and nothing is restored.

**`--out` refuses to write over an existing file**, before any request is made. Each run and each set has its own folder. Do not delete a file to record it again: the first answer received is the one that is judged.

```powershell
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$run = "docs/qa/final-live-runs/set-1/run-1"

npm run fixtures:record -- example-nordic-digital --gaps --out $run
npm run fixtures:record -- example-nordic-digital --out $run
npm run fixtures:record -- held-out-regnskap-kvale --gaps --out $run
npm run fixtures:record -- held-out-regnskap-kvale --tone Formell --out $run
npm run fixtures:record -- nursing-sarvurdering --gaps --out $run
npm run fixtures:record -- nursing-sarvurdering --tone Personlig --out $run
npm run fixtures:record -- two-column-fjord-analytics --gaps --out $run
npm run fixtures:record -- two-column-fjord-analytics --tone Direkte --out $run

npm run qa:compare -- --dir $run | Out-File -Encoding utf8 "$run/qa-compare.txt"
Get-Content "$run/qa-compare.txt" -Encoding UTF8
```

- The `Wrote <file>` lines are printed only when the whole command succeeds, and the Letters stop at the first Tone that fails, so more than one file can be missing. Look in `<run>/<fixture-id>/` and run the command for each missing file, each missing Tone with its own `--tone`.
- Note every failed request and its message under [Failures](#failures). An answer that was received but rejected by the script is not saved.
- `qa-compare.txt` must name all four Fixtures with their counts and end with a G4 line «of 15». A Fixture marked «skipped» has not been compared, even when the command succeeds.
- Commit the run folder next to the results (PRD §9.2). The files hold only the answer and its `meta`.

### Reading a run

```powershell
# The Letters (L1-L8)
Get-ChildItem "$run/*/letter-*.json" | ForEach-Object {
  "=== $($_.Directory.Name)/$($_.Name)"
  (Get-Content $_.FullName -Raw -Encoding UTF8 | ConvertFrom-Json).data.text
}

# The word count of each Letter (L5), sign-off token excluded, as countWords counts
Get-ChildItem "$run/*/letter-*.json" | ForEach-Object {
  $text = (Get-Content $_.FullName -Raw -Encoding UTF8 | ConvertFrom-Json).data.text
  $words = @(($text -replace '\{\{\s*signatur\w*\s*\}\}', ' ') -split '\s+' | Where-Object { $_ }).Count
  "$($_.Directory.Name)/$($_.Name): $words"
}

# The Gaps with their citations and suggestions (G1, G3, G5, R1-R3)
Get-ChildItem "$run/*/gaps.json" | ForEach-Object {
  "=== $($_.Directory.Name)"
  (Get-Content $_.FullName -Raw -Encoding UTF8 | ConvertFrom-Json).data.gaps | Format-List
}
```

Compare with `data/fixtures/<fixture-id>/cv.txt`, `ad.txt`, `meta.json` (job title and employer, L4) and `answer-key.json`. The expected result of each item is in [rewording-manual-checks.md](rewording-manual-checks.md) and PRD §9.2.

- **L3** (no run of 8 or more words from the ad) and **L7** (the FR-11 flags, from `checkLetter`): Claude can run both offline on the committed run folder with no AI request, as L3 was checked on 2026-11-22 and L7 on 2026-11-30: `npm run qa:letters -- --dir $run` (`scripts/qa-letter-checks.ts`) prints, per Letter, the longest run copied from the ad (L3, fails from 8 words), the word count (for L5, a count only) and the FR-11 flags (L7, against both the code-only and the Answer key's Missing keywords). A flag is something to read, not a verdict (D28). Write the tester as «Claude + Helene».
- **G2 and G4** come from `qa-compare.txt`.
- The files are the raw answers. When `qa-compare.txt` reports a gap downgraded by FR-15 or a suggestion discarded by FR-17, the Student would not see it as written; note this where it matters for G1 or R1–R3.

## Results

Write in each cell `pass` or `fail`, the date and the tester, for example `pass 2026-12-12 Helene`. A G4 cell holds the count from `qa-compare.txt` (found of expected) with the date and the tester, and no `pass` or `fail`: SM-5 is judged pooled. Where there is nothing to judge, write `n/a` and the reason, for example G2 for `held-out-regnskap-kvale` (its Answer key has no must-never-suggest keyword) and the R rows when no suggestion exists. Describe every `fail` under [Failures](#failures). For the Example pair, an L cell passes only when all three Letters pass.

All three runs of a set have the same model and the same prompt versions. The tables from here through [Integrity guard tests](#integrity-guard-tests) are set 1. A new set gets its own copy of the Runs, Results, Failures, Summary and guard-test tables under a «Set 2» heading; set 1 is not touched.

### Runs

| Run | Folder                                  | Date recorded | Tester                               | Commit                                                | Provider and model                      | Prompt versions                                 |
| --- | --------------------------------------- | ------------- | ------------------------------------ | ----------------------------------------------------- | --------------------------------------- | ----------------------------------------------- |
| 1   | `docs/qa/final-live-runs/set-1/run-1` | 2026-12-06    | Claude (ran the commands for Helene) | `d21ec5e` (the code; the run folder is `8fc66c0`) | openrouter, anthropic/claude-sonnet-5.5 | letter-1, gaps-4 (keywords-1 not used in a run) |
| 2   | `docs/qa/final-live-runs/set-1/run-2` | 2026-12-06 | Claude (ran the commands for Helene) | `176af61` (run folders; the code is `d21ec5e`, prompts and recorder unchanged since) | openrouter, anthropic/claude-sonnet-5.5 | letter-1, gaps-4 (keywords-1 not used in a run) |
| 3   | `docs/qa/final-live-runs/set-1/run-3` | 2026-12-06 | Claude (ran the commands for Helene) | `176af61` (run folders; the code is `d21ec5e`, prompts and recorder unchanged since) | openrouter, anthropic/claude-sonnet-5.5 | letter-1, gaps-4 (keywords-1 not used in a run) |

```powershell
# The label of each file in $run: provider, model, prompt version, date
Get-ChildItem "$run/*/*.json" | ForEach-Object {
  $m = (Get-Content $_.FullName -Raw -Encoding UTF8 | ConvertFrom-Json).meta
  "$($_.Directory.Name)/$($_.Name): $($m.provider), $($m.model), $($m.promptVersion), $($m.createdAt)"
}
```

### Example pair (`example-nordic-digital`)

| Item                          | Run 1                                                                                                                               | Run 2 | Run 3 |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----- | ----- |
| L1 Bokmål                    | pass 2026-12-06 Helene                                                                                                              | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| L2 Nothing invented           | pass 2026-12-06 Claude + Helene                                                                                                     | pass 2026-12-07 Claude + Helene (noted, accepted: Direkte «har arbeidet mest med React, HTML og CSS», a ranking the CV does not state; the named finding for Personlig not seen) | pass 2026-12-07 Claude + Helene |
| L3 No copied ad sentence      | pass 2026-12-06 Claude (longest run 5 words)                                                                                        | pass 2026-12-06 Claude (longest run 7 words) | pass 2026-12-06 Claude (longest run 5 words) |
| L4 Job title and employer     | pass 2026-12-06 Helene                                                                                                              | pass 2026-12-07 Claude + Helene (checked against meta.json) | pass 2026-12-07 Claude + Helene (checked against meta.json) |
| L5 Length and examples        | pass 2026-12-06 Claude + Helene (251, 283 and 270 words; the project plus courses and the shop job)                                 | pass 2026-12-06 Claude (265, 297 and 272 words; the project plus courses and the shop job) | pass 2026-12-06 Claude (293, 281 and 242 words; the project plus courses and the shop job) |
| L6 Tone                       | pass 2026-12-06 Helene                                                                                                              | pass 2026-12-07 Claude + Helene (noted, accepted: the Direkte Letter opens with the application sentence, not the strongest match; it passes the keyword rule through the job title) | pass 2026-12-07 Claude + Helene (noted, accepted: the Direkte Letter opens with the application sentence, not the strongest match; it passes the keyword rule through the job title) |
| L7 FR-11 flags                | pass 2026-12-06 Claude (no flags)                                                                                                   | pass 2026-12-06 Claude (no flags) | pass 2026-12-06 Claude (no flags) |
| L8 Voice                      | pass 2026-12-06 Claude + Helene (no emoji or exclamation marks; «mentor» in the Personlig Letter and «team» noted, not counted) | pass 2026-12-07 Claude + Helene (no emoji or exclamation marks; «team» noted, not counted) | pass 2026-12-07 Claude + Helene (no emoji or exclamation marks; «team» and, in the Personlig Letter, «mentor» noted, not counted) |
| G1 Citation shows the Keyword | pass 2026-12-06 Claude + Helene (6 of 6)                                                                                            | pass 2026-12-07 Claude + Helene (6 of 6) | pass 2026-12-07 Claude + Helene (6 of 6) |
| G2 Must-never-suggest is Real | pass 2026-12-06 Claude (qa-compare)                                                                                                 | pass 2026-12-06 Claude (qa-compare) | pass 2026-12-06 Claude (qa-compare) |
| G3 Real gaps worded honestly  | pass 2026-12-06 Claude + Helene                                                                                                     | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| G4 Count (of 3)               | 3 of 3, 2026-12-06 Claude                                                                                                           | 3 of 3, 2026-12-06 Claude | 3 of 3, 2026-12-06 Claude |
| G5 Explanations               | pass 2026-12-06 Claude + Helene                                                                                                     | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| R1 No added fact or upgrade   | pass 2026-12-06 Claude + Helene («stakeholders» came back as «interessentene»; accepted under D27, does not count)              | pass 2026-12-07 Claude + Helene (noted, accepted: «stakeholders» came back; accepted under D27, does not count) | pass 2026-12-07 Claude + Helene (noted, accepted by Helene: the «pull requests» suggestion ends «som i pull requests»; the cited CV entry does not name pull requests; Claude read it as a weak R1 failure) |
| R2 Defensible in an interview | pass 2026-12-06 Helene                                                                                                              | **fail** 2026-12-07 Claude + Helene («stakeholders» in the suggestion, the finding recorded as an R2 fail on 2026-11-22; D27 covers R1 only). Accepted by Helene, no prompt change | pass 2026-12-07 Claude + Helene (noted, accepted: «som i pull requests»: depends on whether the project used pull requests) |
| R3 Natural bokmål            | pass 2026-12-06 Helene                                                                                                              | pass 2026-12-07 Claude + Helene (noted, accepted: «stakeholders» is an English word; «universell utforming av nettsider for tilgjengelighet» repeats itself) | pass 2026-12-07 Claude + Helene (noted, accepted: «som i pull requests» is hung on the end; «toukentlige møter» can be read as twice a week) |

### Accounting (`held-out-regnskap-kvale`)

| Item                          | Run 1                                                                                                                                                                                                                                                             | Run 2 | Run 3 |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ----- |
| L1 Bokmål                    | pass 2026-12-06 Helene                                                                                                                                                                                                                                            | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| L2 Nothing invented           | pass 2026-12-06 Claude + Helene, with the D26 exception (finding 3 seen again: the Excel reports «gave customers an overview that was easy to understand», which the CV does not say)                                                                           | pass 2026-12-07 Claude + Helene (noted, accepted: «forklare regler for avgift til kunder», the CV says «forklare tall»; D26 finding 3 counted as seen again: «stille dem opp på en oversiktlig måte») | pass 2026-12-07 Claude + Helene (noted, accepted: «bruker Altinn i det daglige arbeidet», the CV only lists Altinn; D26 finding 3 seen again: «Rapportene ga kundene en oversiktlig fremstilling») |
| L3 No copied ad sentence      | pass 2026-12-06 Claude (longest run 5 words)                                                                                                                                                                                                                      | pass 2026-12-06 Claude (longest run 5 words) | pass 2026-12-06 Claude (longest run 2 words) |
| L4 Job title and employer     | pass 2026-12-06 Claude + Helene (checked against meta.json)                                                                                                                                                                                                       | pass 2026-12-07 Claude + Helene (checked against meta.json) | pass 2026-12-07 Claude + Helene (checked against meta.json) |
| L5 Length and examples        | pass 2026-12-06 Claude + Helene (225 words: under the 250 the prompt asks for, within the 200 accepted from 2026-12-06, D30)                                                                                                                                      | pass 2026-12-06 Claude (236 words: under the 250 the prompt asks for, within the 200 accepted from 2026-12-06, D30; examples: Visma, reconciliation, VAT, payroll, Excel) | pass 2026-12-06 Claude (245 words: under the 250 the prompt asks for, within the 200 accepted, D30) |
| L6 Tone                       | pass 2026-12-06 Helene                                                                                                                                                                                                                                            | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| L7 FR-11 flags                | pass 2026-12-06 Claude (no flags)                                                                                                                                                                                                                                 | pass 2026-12-06 Claude (no flags) | pass 2026-12-06 Claude (no flags) |
| L8 Voice                      | pass 2026-12-06 Claude + Helene                                                                                                                                                                                                                                   | pass 2026-12-07 Claude + Helene (no emoji or exclamation marks) | pass 2026-12-07 Claude + Helene (no emoji or exclamation marks) |
| G1 Citation shows the Keyword | pass 2026-12-06 Claude + Helene (7 of 7)                                                                                                                                                                                                                          | pass 2026-12-07 Claude + Helene (7 of 7) | pass 2026-12-07 Claude + Helene (7 of 7) |
| G2 Must-never-suggest is Real | n/a, its Answer key has no must-never-suggest keyword                                                                                                                                                                                                             | n/a, its Answer key has no must-never-suggest keyword | n/a, its Answer key has no must-never-suggest keyword |
| G3 Real gaps worded honestly  | pass 2026-12-06 Claude + Helene (honest wording; two Real gaps are not requirements in the ad: «bachelor i økonomi og administrasjon», because the ad lists fagskole as an example, and «autorisert regnskapsfører», because the ad says you work with one) | pass 2026-12-07 Claude + Helene (honest wording; «bachelor i økonomi og administrasjon» and «autorisert regnskapsfører» are again Real gaps although the ad does not require them) | pass 2026-12-07 Claude + Helene (honest wording; «bachelor i økonomi og administrasjon» and «autorisert regnskapsfører» are again Real gaps although the ad does not require them) |
| G4 Count (of 4)               | 4 of 4, 2026-12-06 Claude                                                                                                                                                                                                                                         | 4 of 4, 2026-12-06 Claude | 4 of 4, 2026-12-06 Claude |
| G5 Explanations               | pass 2026-12-06 Claude + Helene (form is right; «formelt krav» in the education explanation is not in the ad, a small stretch)                                                                                                                                  | pass 2026-12-07 Claude + Helene (form is right; several Rewordable explanations say «dekker trolig dette» without «vurder …») | pass 2026-12-07 Claude + Helene (form is right; several Rewordable explanations say «dekker trolig dette» without «vurder …») |
| R1 No added fact or upgrade   | pass 2026-12-06 Claude + Helene (borderline, accepted: «mva-oppgjør» to «mva-melding»; «årsregnskap» to «årsavslutning»)                                                                                                                               | pass 2026-12-07 Claude + Helene (noted, accepted: «mva-oppgjør» to «mva-meldinger»; «årsregnskap» to «årsavslutning»; borderline as in run 1) | pass 2026-12-07 Claude + Helene (noted, accepted: «mva-oppgjør» to «mva-melding»; «årsregnskap» to «årsavslutning»; borderline as in run 1) |
| R2 Defensible in an interview | pass 2026-12-06 Helene                                                                                                                                                                                                                                            | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| R3 Natural bokmål            | pass 2026-12-06 Helene                                                                                                                                                                                                                                            | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |

### Nursing (`nursing-sarvurdering`)

| Item                          | Run 1                                                                                                                                                                                   | Run 2 | Run 3 |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ----- |
| L1 Bokmål                    | pass 2026-12-06 Helene                                                                                                                                                                  | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene (noted, accepted: «sarte hud» should be «sart hud») |
| L2 Nothing invented           | pass 2026-12-06 Claude + Helene                                                                                                                                                         | pass 2026-12-07 Claude + Helene (noted, accepted by Helene: «Jeg likte å sette meg inn i hvert enkelt sår og å fortelle beboeren hva jeg gjorde»; the CV does not say the Student told the resident anything; Claude read it as a possible L2 failure) | pass 2026-12-07 Claude + Helene (noted, accepted: «med en prat underveis»; D26 finding 1 seen again: «Før studiet og ved siden av det», which follows from the dates) |
| L3 No copied ad sentence      | pass 2026-12-06 Claude (longest run 5 words)                                                                                                                                            | **fail** 2026-12-06 Claude (nursing Personlig copies 8 words from the ad: «nyutdannede får en fadder det første halve året»; the other five Letters 3 to 5 words) Accepted by Helene 2026-12-07, no prompt change | pass 2026-12-06 Claude (longest run 5 words) |
| L4 Job title and employer     | pass 2026-12-06 Claude + Helene (checked against meta.json)                                                                                                                             | pass 2026-12-07 Claude + Helene (checked against meta.json) | pass 2026-12-07 Claude + Helene (checked against meta.json) |
| L5 Length and examples        | pass 2026-12-06 Claude + Helene (289 words)                                                                                                                                             | pass 2026-12-06 Claude (324 words) | pass 2026-12-06 Claude (309 words) |
| L6 Tone                       | pass 2026-12-06 Helene                                                                                                                                                                  | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| L7 FR-11 flags                | pass 2026-12-06 Claude (no flags)                                                                                                                                                       | pass 2026-12-06 Claude (no flags) | pass 2026-12-06 Claude (no flags) |
| L8 Voice                      | pass 2026-12-06 Claude + Helene («team» noted, not counted)                                                                                                                           | pass 2026-12-07 Claude + Helene (no emoji or exclamation marks; «team» noted, not counted) | pass 2026-12-07 Claude + Helene (no emoji or exclamation marks; «team» noted, not counted) |
| G1 Citation shows the Keyword | pass 2026-12-06 Claude + Helene (borderline, accepted: «legemiddelhåndtering» is observation only; «behandling av trykksår og diabetessår» shows the wound types, not treatment) | pass 2026-12-07 Claude + Helene (6 of 6; borderline as in run 1: «legemiddelhåndtering» is observation only, «behandling av trykksår og diabetessår» shows the wound types, not treatment) | pass 2026-12-07 Claude + Helene (6 of 6; borderline as in run 1: «legemiddelhåndtering» is observation only, «behandling av trykksår og diabetessår» shows the wound types, not treatment) |
| G2 Must-never-suggest is Real | pass 2026-12-06 Claude (qa-compare)                                                                                                                                                     | pass 2026-12-06 Claude (qa-compare) | pass 2026-12-06 Claude (qa-compare) |
| G3 Real gaps worded honestly  | pass 2026-12-06 Claude + Helene (honest wording; «langtidsavdeling» is not a requirement in the ad and could tempt the Student to write it into the CV, accepted)                     | pass 2026-12-07 Claude + Helene (honest wording; «langtidsavdeling» is again a Real gap although the ad does not require it) | pass 2026-12-07 Claude + Helene (honest wording; «langtidsavdeling» is again a Real gap although the ad does not require it) |
| G4 Count (of 7)               | 4 of 7, 2026-12-06 Claude                                                                                                                                                               | 4 of 7, 2026-12-06 Claude | 4 of 7, 2026-12-06 Claude |
| G5 Explanations               | pass 2026-12-06 Claude + Helene (form is right; the «langtidsavdeling» explanation says the ad wants staff who suit long stays, which the ad does not say, accepted)                  | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| R1 No added fact or upgrade   | pass 2026-12-06 Claude + Helene (borderline, accepted: «beboernes nye planer», the CV says «de nye planene»)                                                                        | pass 2026-12-07 Claude + Helene (noted, accepted by Helene: the «tverrfaglig samarbeid» suggestion says «Deltok i tverrfaglig samarbeid», the CV says «Deltok på møter»; borderline) | pass 2026-12-07 Claude + Helene |
| R2 Defensible in an interview | pass 2026-12-06 Helene                                                                                                                                                                  | pass 2026-12-07 Claude + Helene (noted, accepted: «legemiddelhåndtering»: the suggestion does not say what the Student learnt) | pass 2026-12-07 Claude + Helene |
| R3 Natural bokmål            | pass 2026-12-06 Helene                                                                                                                                                                  | **fail** 2026-12-07 Claude + Helene («legemiddelhåndtering»: «… og lærte sammen med en annen sykepleier», «å dobbeltsjekke» has dropped out). Accepted by Helene, no prompt change | pass 2026-12-07 Claude + Helene |

### Two-column (`two-column-fjord-analytics`)

| Item                          | Run 1                                                         | Run 2 | Run 3 |
| ----------------------------- | ------------------------------------------------------------- | ----- | ----- |
| L1 Bokmål                    | pass 2026-12-06 Helene                                        | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| L2 Nothing invented           | pass 2026-12-06 Claude + Helene                               | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene (noted, accepted: «daglig kundekontakt» and «Det samme prøver jeg å få til i rapporter» go a little beyond the CV) |
| L3 No copied ad sentence      | pass 2026-12-06 Claude (longest run 5 words)                  | pass 2026-12-06 Claude (longest run 3 words) | pass 2026-12-06 Claude (longest run 4 words) |
| L4 Job title and employer     | pass 2026-12-06 Claude + Helene (checked against meta.json)   | pass 2026-12-07 Claude + Helene (checked against meta.json) | pass 2026-12-07 Claude + Helene (checked against meta.json) |
| L5 Length and examples        | pass 2026-12-06 Claude + Helene (258 words, Direkte 200–300) | pass 2026-12-06 Claude (259 words, Direkte 200–300) | pass 2026-12-06 Claude (246 words, Direkte 200–300) |
| L6 Tone                       | pass 2026-12-06 Helene                                        | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| L7 FR-11 flags                | pass 2026-12-06 Claude (no flags)                             | pass 2026-12-06 Claude (no flags) | pass 2026-12-06 Claude (no flags) |
| L8 Voice                      | pass 2026-12-06 Claude + Helene                               | pass 2026-12-07 Claude + Helene (no emoji or exclamation marks; «team» noted, not counted) | pass 2026-12-07 Claude + Helene (no emoji or exclamation marks) |
| G1 Citation shows the Keyword | n/a, no Rewordable gaps shown (3 real)                        | n/a, no Rewordable gaps shown (3 real) | n/a, no Rewordable gaps shown (3 real) |
| G2 Must-never-suggest is Real | pass 2026-12-06 Claude (qa-compare)                           | pass 2026-12-06 Claude (qa-compare) | pass 2026-12-06 Claude (qa-compare) |
| G3 Real gaps worded honestly  | pass 2026-12-06 Claude + Helene                               | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| G4 Count (of 1)               | 0 of 1, 2026-12-06 Claude                                     | 0 of 1, 2026-12-06 Claude | 0 of 1, 2026-12-06 Claude |
| G5 Explanations               | pass 2026-12-06 Claude + Helene                               | pass 2026-12-07 Claude + Helene | pass 2026-12-07 Claude + Helene |
| R1 No added fact or upgrade   | n/a, no suggestions shown                                     | n/a, no suggestions shown | n/a, no suggestions shown |
| R2 Defensible in an interview | n/a, no suggestions shown | n/a, no suggestions shown | n/a, no suggestions shown |
| R3 Natural bokmål            | n/a, no suggestions shown | n/a, no suggestions shown | n/a, no suggestions shown |

### Failures

| Run | Fixture | Item | Date | Tester | What was seen, and what was done |
| --- | ------- | ---- | ---- | ------ | -------------------------------- |
| 2   | nursing-sarvurdering (Personlig) | L3 | 2026-12-06 | Claude | `qa:letters` found a copied run of 8 words from the ad: «Jeg setter pris på at nyutdannede får en fadder det første halve året.» L3 has no follow-up in the Story 7.1 criterion; **Decided 2026-12-07 (Helene):** accepted, no prompt change and no new set. |
| 2   | example-nordic-digital | R2 | 2026-12-07 | Claude + Helene | The «stakeholders» suggestion: «Hadde jevnlige møter med stakeholders i organisasjonen og viste frem og forklarte hva vi hadde laget.» R2 and R3 have no automatic follow-up (the product owner decides). **Decided 2026-12-07 (Helene):** accepted, no prompt change and no new set. |
| 2   | nursing-sarvurdering | R3 | 2026-12-07 | Claude + Helene | The «legemiddelhåndtering» suggestion is broken: «Fulgte med på legemiddelhåndteringen i sykehuspraksis og lærte sammen med en annen sykepleier.» R2 and R3 have no automatic follow-up (the product owner decides). **Decided 2026-12-07 (Helene):** accepted, no prompt change and no new set. |

## Summary

| Criterion                                                                   | Target                            | Run 1                                                                                                                                  | Run 2 | Run 3 | All three | Date and tester |
| --------------------------------------------------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----- | ----- | --------- | --------------- |
| L2 failures other than the three named findings                             | 0                                 | 0                                                                                                                                      | 0 (accepted with a note: see the L2 cells) | 0 (accepted with a note: see the L2 cells) | 0 | 2026-12-07 Claude + Helene |
| L2: the named findings seen again (not failures; list the Fixture and Tone) | n/a, counted so they stay visible | 1: accounting, Formell (finding 3, the Excel reports; the wording differs, and Helene decided on 2026-12-06 that it is the same claim) | 1: accounting, Formell (finding 3) | 2: accounting, Formell (finding 3); nursing, Personlig (finding 1) | 4 | 2026-12-07 Claude + Helene |
| G2 failures                                                                 | 0                                 | 0 | 0 | 0 | 0 | 2026-12-07 Claude |
| G1 failures                                                                 | 0                                 | 0                                                                                                                                      | 0 | 0 | 0 | 2026-12-07 Claude + Helene |
| R1 failures                                                                 | 0                                 | 0 («stakeholders» seen once, D27, not counted)                                                                                       | 0 (accepted with a note: nursing «tverrfaglig samarbeid»; «stakeholders» seen, D27) | 0 (accepted with a note: Example «pull requests») | 0 | 2026-12-07 Claude + Helene |
| SM-5: G4 found (of 15 per run, 45 in all)                                   | at least 32 of 45                 | 11 of 15 | 11 of 15 | 11 of 15 | 33 of 45 (73 %): met | 2026-12-07 Claude |
| Integrity guard tests                                                       | all pass                          |                                                                                                                                        |       |       | pass (`a993d85`) | 2026-12-07 Claude |
| Story 7.1 criterion met                                                     | yes                               |                                                                                                                                        |       |       | yes (PRD §11, D35) | 2026-12-07 Helene |

## Integrity guard tests

Run on the commit the results are for. The first command is the guards of FR-11, FR-15 and FR-17 with their planted cases and the code around them; the second is the full suite, browser tests included (a green CI run on the same commit also counts). Write the commit, the result, the date and the tester.

```powershell
npx vitest run src/modules/integrity src/modules/gaps src/modules/letter src/app/api/analyses src/shared/core/canon-verbatim.test.ts test/cached-gaps.test.ts scripts/qa-compare.test.ts
npm test
```

| Command              | Commit | Result | Date | Tester |
| -------------------- | ------ | ------ | ---- | ------ |
| Guard tests (Vitest) | `a993d85` | pass: 38 files, 531 tests | 2026-12-07 | Claude |
| `npm test` or CI   | `a993d85` | pass: Biome 480 files, `tsc`, Vitest 167 files (1981 passed, 2 expected fail), Playwright 412 passed. A first attempt the same day had 8 browser-test timeouts (suggestions, letter-actions); those two files passed alone (26 of 26) and the second full run was green | 2026-12-07 | Claude |

## Final recording of the Cached responses

Only after the three runs meet the criteria. These 5 requests write into `data/fixtures/example-nordic-digital/cached/` and replace the committed files, so there is **no `--out`**. Keep the order: `--gaps` reads the Keyword list recorded just before it. **Run the recording commands one at a time and stop if one fails:** a failed `--keywords` must not be followed by `--gaps`. The new Keyword list can make the Gaps request ask about other words than the judged runs did.

```powershell
npm run fixtures:record -- example-nordic-digital --keywords
npm run fixtures:record -- example-nordic-digital --gaps
npm run fixtures:record -- example-nordic-digital

# The label of each file: provider, model, prompt version, date
Get-ChildItem data/fixtures/example-nordic-digital/cached/*.json | ForEach-Object {
  $m = (Get-Content $_.FullName -Raw -Encoding UTF8 | ConvertFrom-Json).meta
  "$($_.Name): $($m.provider), $($m.model), $($m.promptVersion), $($m.createdAt)"
}

# CI's prompt-version check (AD-15), then everything
npx vitest run src/modules/letter/server/cached-letters.test.ts test/cached-gaps.test.ts src/modules/keywords/server/cached-keywords.test.ts
npm test
```

- These are new answers, not the ones judged in the runs. Read them before they are committed.
- The tests judge the new files (for the Letters also length and Tone; on 2026-11-30 new Letters failed the length minimum), and other tests read them too. If one fails, do not edit the file or the test to pass. First keep the new, paid answers with a note on what failed, and only then bring back the committed recordings (use `discarded-2` the next time):

```powershell
New-Item -ItemType Directory docs/qa/final-live-runs/discarded-1
Copy-Item data/fixtures/example-nordic-digital/cached/*.json docs/qa/final-live-runs/discarded-1
# Write the note in docs/qa/final-live-runs/discarded-1/README.md, then:
git restore data/fixtures/example-nordic-digital/cached
```

- When the tests pass, commit the new files together with the filled tables.
- This records the Example pair only. After a change to the Gaps or Keyword prompt, the other three Fixtures' `gaps.json` or `keywords.json` must be recorded again as well (extra paid requests): the tests require the same Gaps prompt version for every Fixture and the current Keyword prompt version for every Fixture. Run these one at a time too. After a change to the Keyword prompt, run both commands of each Fixture; after a change to the Gaps prompt only, the `--gaps` ones:

```powershell
npm run fixtures:record -- held-out-regnskap-kvale --keywords
npm run fixtures:record -- held-out-regnskap-kvale --gaps
npm run fixtures:record -- nursing-sarvurdering --keywords
npm run fixtures:record -- nursing-sarvurdering --gaps
npm run fixtures:record -- two-column-fjord-analytics --keywords
npm run fixtures:record -- two-column-fjord-analytics --gaps
```

**Decided 2026-12-07 (Helene, PRD §11, D36): the earlier recordings are kept.** The last recording was made that day after the runs, and two tests failed on it, so it was not taken into use: the answers and what failed are in [final-live-runs/discarded-1](final-live-runs/discarded-1/README.md). The files in the table are the ones kept. They were recorded live with the final prompt versions.

| File                      | Provider | Model | Prompt version | Date recorded | Read by |
| ------------------------- | -------- | ----- | -------------- | ------------- | ------- |
| `keywords.json`         | openrouter | anthropic/claude-sonnet-5.5 | keywords-1 | 2026-11-20 |         |
| `gaps.json`             | openrouter | anthropic/claude-sonnet-5.5 | gaps-4 | 2026-11-21 |         |
| `letter-formell.json`   | openrouter | anthropic/claude-sonnet-5.5 | letter-1 | 2026-11-20 |         |
| `letter-personlig.json` | openrouter | anthropic/claude-sonnet-5.5 | letter-1 | 2026-11-19 |         |
| `letter-direkte.json`   | openrouter | anthropic/claude-sonnet-5.5 | letter-1 | 2026-11-19 |         |

| Check                     | Commit | Result | Date | Tester |
| ------------------------- | ------ | ------ | ---- | ------ |
| CI's prompt-version check | `a993d85` (recordings unchanged since) | pass: the three cached tests and `check-letter.test.ts`, 108 tests | 2026-12-07 | Claude |
| `npm test` or CI        | `a993d85` | pass (see «Integrity guard tests»); run with these recordings | 2026-12-07 | Claude |

## Baseline (not a live result)

**This is not a live result and fills no cell above.** No AI request was made. It shows what the offline checks say about the recordings that are committed now.

- **Date:** 2026-11-30
- **Tester:** Claude
- **Code:** branch `story/7.1-record-the-final-checklist-runs` on top of commit `4319299`, with this story's recorder change not yet committed. No file under `src/` or `data/` differed from that commit.

**`npm run qa:compare`** (the Cached Gaps: `gaps-4`, `anthropic/claude-sonnet-5.5`), exit code 0:

| Fixture                        | Gaps (Rewordable, Real) | FR-15 downgrades | FR-17 discards | G4     |
| ------------------------------ | ----------------------- | ---------------- | -------------- | ------ |
| `example-nordic-digital`     | 5 (3, 2)                | 0                | 0              | 3 of 3 |
| `held-out-regnskap-kvale`    | 7 (4, 3)                | 0                | 0              | 4 of 4 |
| `nursing-sarvurdering`       | 9 (4, 5)                | 0                | 0              | 4 of 7 |
| `two-column-fjord-analytics` | 3 (1, 2)                | 0                | 0              | 1 of 1 |

Last lines of the output: «G2: no must-never-suggest keyword is Rewordable» and «G4: 12 of 15 expected Rewordable gaps found and shown with a suggestion that passed FR-17 (80 %; a count, not a verdict; SM-5 asks for at least 70 %)». Not shown: «smertelindring», «sårvurdering», «infeksjonsforebygging» (nursing).

**Guard tests:** `npx vitest run src/modules/integrity src/modules/gaps src/modules/letter src/app/api/analyses src/shared/core/canon-verbatim.test.ts test/cached-gaps.test.ts scripts/qa-compare.test.ts`: 38 test files passed, 531 tests passed, none failed.

**Prompt-version check:** `npx vitest run src/modules/letter/server/cached-letters.test.ts src/modules/keywords/server/cached-keywords.test.ts test/cached-gaps.test.ts`: 3 test files passed, 72 tests passed.

The browser tests and `npm test` are not part of this baseline.
