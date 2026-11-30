# Letter prompt fix tried on 2026-11-30 and not kept

Evidence only. The app still uses the prompt `letter-1` and its Cached Letters.

The L2 row of `docs/qa/rewording-manual-checks.md` failed on three findings in the live Letters of 2026-11-22. Two prompt versions were tried with live requests (provider and model are in each file's `meta`). Neither was committed.

| Folder  | Prompt     | Letters | What was seen |
| ------- | ---------- | ------- | ------------- |
| `run-1` | `letter-2` | 5       | The three findings were gone, but new ones appeared (a job that ended in 2025 written as «siden 2022», «lang praksis», tools placed where the CV does not place them). Four of five under 250 words. |
| `run-2` | `letter-3` | 5       | No clear factual error found. Example pair Direkte copies 9 words in a row from the ad (L3). Example pair Formell 247 words, accounting Formell 237 (L5). |
| `run-3` | `letter-3` | 2       | Example pair Formell and Direkte recorded again. Direkte 247 words (L5), so the Cached Letter test still failed. |

`letter-3-prompt.diff` is the `letter-3` change to `src/modules/letter/server/prompts/letter.ts`. `letter-2` was an earlier form of it: the rules on timing, lengths of time and results, without the length target, the past tense for ended jobs, «lang praksis», where a tool was used, and what a job involved.

The facts were compared with the CVs by Claude, not yet by a person.
