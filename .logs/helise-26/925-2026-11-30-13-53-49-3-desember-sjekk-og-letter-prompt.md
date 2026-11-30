# 3. desember-sjekk, L7 og forsøk på Letter-prompt-fiks

## 2026-11-30 kl. 13:53 — Helise-26

### Oppgave
Finne neste steg i BMad, sjekke at de automatiske testene for FR-13 til FR-17 består, kjøre L7, føre L2-feilene og prøve en prompt-fiks for dem.

### Plan
- Kjøre `npm test` og lese `ci`-status for `main`.
- Kjøre `checkLetter` utenom appen på de lagrede live-brevene fra 2026-11-22, og lese brevene mot CV-ene.
- Prøve en ny Letter-prompt på en egen gren, ta opp live (bestilt av Helene) og kontrollere L2, L3, L5 og L7.

### Resultat
- `ci` grønn på `main` (`b0da274`). Lokal `npm test`: lint, typecheck og enhetstester ok, e2e 394 bestått og 2 feilet (`e2e/ai-notice.spec.ts:358` og `:379`); begge bestod alene.
- L7: feil. Ett falskt flagg («autorisert regnskapsfører», regnskap Formell), ingen Missing keyword eller Upgrade word oversett. Raden er ført av Helene.
- L2: endret fra bestått til feil med tre funn i brevene fra 2026-11-22. Helene har besluttet 3. desember-punktet (R1-unntak, ingen kutt).
- Prompt-fiks: `letter-2` og `letter-3`, 12 betalte live-brev. Ikke beholdt: Cached Letters klarte ikke 250-ordskravet (siste: Direkte 247). Prompt, tester og Cached Letters er tilbake til `letter-1`. L2-funnene er godtatt som grense for v1.
- Bevis: `docs/qa/rewording-live-runs/2026-11-30/` (tre mapper, `README.md`, `letter-3-prompt.diff`). Faktasjekken av disse brevene er gjort av Claude, ikke av et menneske.
- Etter tilbakestillingen: 1871 enhetstester bestått (2 forventede feil), Biome ren. e2e ikke kjørt på nytt.
- `docs/qa/rewording-manual-checks.md` og bevismappen er ukommitterte på `main`. Grenen `fix/letter-prompt-2` (uten egne commits) er slettet.

### Åpne punkter
- `checkLetter` (FR-11) flagger «autorisert regnskapsfører» når brevet omtaler en kollega fra annonsen (L7 feil); avgjør om det rettes eller føres som akseptert grense
- Story 7.3/7.5: før de aksepterte grensene fra 2026-11-30 i README og PRD §11: L2-funnene i `letter-1`-brev og R1-feilen «stakeholders»
- Brev under 250 ord (L5): 232 ord live 2026-11-22, og 237–247 ord i flere `letter-3`-brev; ta med før den siste innspillingen i Story 7.1
- To e2e-tester i `e2e/ai-notice.spec.ts` (linje 358 og 379) feilet lokalt i full kjøring og bestod alene; trolig ustabile
- `goal.md` (7.1) sier at L7, G1, G3 og G5 ikke er kjørt og nevner to R1/R2-feil; radene er endret 2026-11-30, så les over før `/goal`
- Etterpå, på Helenes bestilling: `goal.md` oppdatert for Story 7.1, sjekklista og bevismappen committet (`760413d`) og merget til `main` i PR #110 etter grønn `ci`; det erstatter «ukommitterte på `main`» under Resultat.
- Merk til Story 7.1: AC-en krever null L2-feil i alle de endelige kjøringene; den godtatte grensen endrer ikke det (nytt punkt i `issues.md`).
