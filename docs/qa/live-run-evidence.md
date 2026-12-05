# Screenshots or a recording of one live run

Story 7.5 (PRD addendum §6.2: «Screenshots or a short recording of one live run are committed to `docs/qa/` next to the live Fixture outputs»; PRD §9.4).

**Status 2026-12-05: not made.** This is Helene's, because a live run needs her key and her eyes. Claude has made no live AI request and does not stand in for it. An empty row means open, not done.

| What | Date | Who | File | Notes |
|---|---|---|---|---|
| Screenshots or a short recording of one live run (a Fixture run with a real key, showing the score, a Gap with its suggestion and the Letter) | | | | |

**What exists, and is not a live run.** `docs/screenshot-soknad.png` is the result of the Example pair in **Test mode** (Cached responses, 63 % samsvar, 12 av 19 nøkkelord), taken in Story 7.3 from a copy of the working tree without `.env`. It shows the app, but no AI request was made for it.

**When Helene makes the live run.**

- Run a Fixture with `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY` in `.env` (README, «Environment variables and live AI»), and save the screenshot or the recording in `docs/qa/`, next to the live outputs of Story 7.1 (`docs/qa/final-live-runs/`, which does not exist yet and is created when those runs are recorded; the earlier live outputs are in `docs/qa/rewording-live-runs/`).
- Before saving, check that nothing on the screen or in the file shows the key, the Access code, a session token or real personal data. Only the Fixtures' made-up CVs and ads are used.
- Write the date, who made it, the file name and what it shows in the row above.
