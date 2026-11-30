# Teknologiillustrasjon i SVG

## 2026-11-30 kl. 12:08 — Helise-26

### Oppgave
Lage en illustrasjon i SVG-format av teknologien som brukes i applikasjonen.
Deretter: en SVG til, med teknologistacken delt i frontend, backend, database og AI.

### Plan
- Hente teknologivalgene fra `package.json`, konfigfilene, kildekoden og `docs/architecture.md`.
- Tegne en lagdelt oversikt (nettleser, server, KI, data, kjøring og kvalitet) med fargene fra `DESIGN.md`.
- Rendre med Chromium og se over resultatet.

### Resultat
- Ny fil `docs/technology.svg` (1200×1000, engelsk tekst, `title` og `desc` for skjermleser). Ukommittert.
- Vercel-boksen sier «Frozen skeleton, no AI», i tråd med README og D23.
- Kontrollert ved rendring i Chromium. Ingen kode er endret, og ingen tester er kjørt.
- Fontene er ikke bygd inn i SVG-en; uten Schibsted Grotesk og Archivo installert brukes reservefonter.
- Ny fil `docs/tech-stack.svg` (1200×620) med de fire kategoriene; hosting, test og CI er ikke med, de står i `docs/technology.svg`. Ukommittert, kontrollert ved rendring i Chromium.
- Begge SVG-filene committet etterpå (`0ba55fe`) på grenen `docs/tech-illustrations`; det erstatter «Ukommittert» over. Ikke pushet, ingen PR.
- Til slutt, på brukerens bestilling: `goal.md` (Epic 7) committet, grenen pushet og PR #109 åpnet mot `main`, for merge når `ci` er grønn; det erstatter «Ikke pushet, ingen PR» over.
- PR #109 merget til `main` (`b0da274`) etter grønn `ci`. Grenen `docs/tech-illustrations` slettet lokalt og på GitHub på brukerens bestilling.

### Åpne punkter
- `docs/architecture.md` §7 sier fortsatt at Vercel bygger og deployer `main`, men `main` har vært frosset siden 2026-11-19 (D23); rett før innlevering.
