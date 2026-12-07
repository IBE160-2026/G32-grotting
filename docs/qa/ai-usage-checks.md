# AI usage checks (NFR-8, SM-6)

The monthly check of the AI provider's usage page. The provider is OpenRouter, with a monthly limit of 20 USD set there (NFR-8). SM-6 asks for at most 200 NOK in every month of development and demonstration. **A row is a result only when the Date, Checker and Result columns are filled in. A blank Result means open, not passed.**

| # | Month | Date | Checker | What was read on the usage page | Result |
| - | ----- | ---- | ------- | ------------------------------- | ------ |
| 1 | November 2026 | 2026-12-06 | Claude, read through the key endpoint (`GET /api/v1/key`) | Spend for the month in USD and NOK, and the limit still set to 20 USD. The key's lifetime usage is 1.99 USD and December so far is 0.13 USD, so every earlier month together cost at most 1.86 USD (about 20 NOK), well under 200 NOK. The monthly limit is 20 USD, resets monthly. | pass; the November figure alone cannot be read back, Helene may confirm it on the dashboard |
| 2 | December 2026, before the live runs of Story 7.1 and 7.2 | 2026-12-06 | Claude, read through the key endpoint | Credit left against the 30 paid requests of Story 7.1, the last recording (5) and up to 52 for Story 7.2. Limit 20 USD, 19.87 USD left. The bake-off cost about 0.03 USD per request (`docs/qa/bake-off/2026-11-18/results.md`), so 87 requests cost about 2.6 USD at most. | pass; enough credit for all the live runs |
| 3 | December 2026, after the live runs |  |  | Spend for the month, and the limit still set. |  |
