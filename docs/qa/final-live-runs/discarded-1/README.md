# Discarded recording 1 (2026-12-07)

The last recording of the Example pair's Cached responses (FR-27), made after the final checklist runs (PRD §11, D35). The five files here were recorded live (`openrouter`, `anthropic/claude-sonnet-5.5`; `keywords-1`, `gaps-4`, `letter-1`; 2026-12-07 16:25–16:26 UTC) and **not** taken into use, because two tests failed on them. The committed recordings were restored. No file or test was edited.

## What failed (`npx vitest run`: 2 failed, 1979 passed, 2 expected fail)

1. `test/cached-gaps.test.ts`, «exactly one Gap per Missing keyword, in the Answer key's order»: the new Keyword list says «REST API» where the old one said «REST API-er». The Gaps request then named both «REST-API» (from the Answer key) and «REST API», which normalise to the same word, so the raw list holds the same Gap twice (8 different keys, 9 Gaps).
2. `src/modules/integrity/core/check-letter.test.ts`, «the direkte Letter has no flag against the saved AI list»: the Letter says «Dere bygger for offentlig og privat sektor, og der er tilgjengelighet viktig», and FR-11 flags «tilgjengelighet» as an Unsupported claim. The sentence is about the employer's customers, not a claim about the Student, so it looks like the kind of false positive in D28.

## Also seen

- The new Keyword list has 18 keywords, not 19: «retrospektiv» is gone. The match score of the Example pair would change from 12 of 19 to a lower count, which the README and other texts name.
- The three Letters passed the length, Tone and shape tests (264, 274 and 283 words), and `qa:letters` found no L3 failure.
- The browser tests were not run on these files.
