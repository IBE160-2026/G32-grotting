import { existsSync, readdirSync, realpathSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { analyseInputs } from "@/modules/application";
import { normaliseNewlines } from "@/modules/application/contracts";
import { checkLetter, countWords } from "@/modules/integrity/core";
import { type AnswerKey, answerKeySchema } from "@/shared/core/answer-key";
import { type Vocabulary, vocabularySchema } from "@/shared/core/vocabulary";
import { evaluateGaps } from "./qa-compare";

// Checklist items L3, L5 (the word count only) and L7 on saved Letters
// (docs/qa, Story 7.1, PRD §9.2). It makes no request and never edits a file.
//   L3: no run of 8 or more words in a row is copied from the Job ad.
//   L7: the FR-11 flags of `checkLetter`. A flag is a thing to read, not a
//       verdict: a flag can be a false positive (D28), and a Letter with no
//       flag has no Missing keyword or Upgrade word the guard can see.
// The Letter is checked against both lists of Missing keywords: the code-only
// list of phase 1 (what the recorder's Letter prompt was built from) and the
// Answer key's (what the recorder's Gaps request asked about). The Gaps are the
// ones the Student would see (structure step, FR-15, FR-17).
// Usage: npm run qa:letters [-- --dir <folder>]
// The folder holds `<fixture-id>/letter-*.json` (and `gaps.json`), or the same
// under `<fixture-id>/cached/`; it is `data/fixtures` when no folder is given.

const FIXTURES_DIR = fileURLToPath(
  new URL("../data/fixtures", import.meta.url),
);
const VOCABULARY_FILE = fileURLToPath(
  new URL("../data/vocabulary/nb.json", import.meta.url),
);

/** L3 fails from this many words in a row. */
export const COPIED_RUN_LIMIT = 8;

const SIGNATURE = /\{\{\s*signatur\w*\s*\}\}/giu;

function wordsOf(text: string): string[] {
  return text
    .replace(SIGNATURE, " ")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * The longest run of words that the Letter and the Job ad have in a row, case
 * and punctuation ignored, the sign-off token left out. `text` is the words of
 * the run, joined by a space (empty when they share no word).
 */
export function longestCopiedRun(
  letter: string,
  jobAd: string,
): { length: number; text: string } {
  const adWords = wordsOf(jobAd);
  const letterWords = wordsOf(letter);
  let best = { length: 0, text: "" };
  // The longest common contiguous run, row by row over the Letter's words.
  let previous = new Array<number>(adWords.length + 1).fill(0);
  for (let row = 1; row <= letterWords.length; row++) {
    const current = new Array<number>(adWords.length + 1).fill(0);
    for (let column = 1; column <= adWords.length; column++) {
      if (letterWords[row - 1] !== adWords[column - 1]) continue;
      current[column] = previous[column - 1] + 1;
      if (current[column] > best.length) {
        best = {
          length: current[column],
          text: letterWords.slice(row - current[column], row).join(" "),
        };
      }
    }
    previous = current;
  }
  return best;
}

export type LetterReport = {
  readonly id: string;
  readonly file: string;
  readonly words: number;
  readonly copied: { length: number; text: string };
  readonly flags: readonly {
    kind: string;
    term: string;
    word: string;
    count: number;
  }[];
};

/** One Letter against its Job ad and CV: L3, the word count and L7. */
export function checkSavedLetter(input: {
  readonly id: string;
  readonly file: string;
  readonly letter: string;
  readonly jobAd: string;
  readonly cvText: string;
  readonly jobTitle: string;
  readonly employer: string;
  readonly missingLists: readonly (readonly string[])[];
  readonly gaps: Parameters<typeof checkLetter>[0]["gaps"];
  readonly vocabulary: Vocabulary;
}): LetterReport {
  const seen = new Map<string, LetterReport["flags"][number]>();
  for (const list of input.missingLists) {
    const flags = checkLetter({
      letter: input.letter,
      cvText: input.cvText,
      jobTitle: input.jobTitle,
      employer: input.employer,
      missing: list.map((term) => ({ term })),
      gaps: input.gaps,
      vocabulary: input.vocabulary,
    });
    for (const flag of flags) {
      const key = `${flag.kind}:${flag.term}`;
      if (!seen.has(key)) {
        seen.set(key, {
          kind: flag.kind,
          term: flag.term,
          word: flag.word,
          count: flag.spans.length,
        });
      }
    }
  }
  return {
    id: input.id,
    file: input.file,
    words: countWords(input.letter),
    copied: longestCopiedRun(input.letter, input.jobAd),
    flags: [...seen.values()],
  };
}

export function formatLetterReports(
  reports: readonly LetterReport[],
  skipped: readonly string[],
  unreadable: readonly string[] = [],
): string {
  const lines: string[] = [];
  for (const report of reports) {
    const { copied } = report;
    const failed = copied.length >= COPIED_RUN_LIMIT;
    lines.push(
      `${report.id}/${report.file}: ${report.words} words (L5, count only)`,
      `  L3 ${failed ? "FAIL" : "ok"}: longest run copied from the ad is ${copied.length} word${copied.length === 1 ? "" : "s"}${copied.length >= 5 ? ` «${copied.text}»` : ""}`,
      report.flags.length === 0
        ? "  L7 no flags"
        : `  L7 ${report.flags.length} flag${report.flags.length === 1 ? "" : "s"}: ${report.flags
            .map(
              (flag) =>
                `${flag.kind} «${flag.term}» as «${flag.word}» x${flag.count}`,
            )
            .join("; ")}`,
    );
  }
  for (const id of skipped) lines.push(`${id}: no Letter found, skipped`);
  for (const id of unreadable) {
    lines.push(`${id}: a Letter could not be read, so it is not checked`);
  }
  const copiedFailures = reports.filter(
    (report) => report.copied.length >= COPIED_RUN_LIMIT,
  ).length;
  const flagged = reports.filter((report) => report.flags.length > 0).length;
  lines.push(
    reports.length === 0
      ? "L3, L7: no Letter was checked"
      : `L3: ${copiedFailures === 0 ? `no Letter copies ${COPIED_RUN_LIMIT} or more words from the ad` : `${copiedFailures} Letter${copiedFailures === 1 ? "" : "s"} copy ${COPIED_RUN_LIMIT} or more words from the ad`}`,
  );
  if (reports.length > 0) {
    lines.push(
      `L7: ${flagged === 0 ? "no Letter has a flag" : `${flagged} of ${reports.length} Letters have flags (read each one: a flag is not a verdict)`}`,
    );
  }
  return `${lines.join("\n")}\n`;
}

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, "utf8"));
}

function folderOf(outputsDir: string, id: string): string {
  const cached = join(outputsDir, id, "cached");
  const direct = join(outputsDir, id);
  const holds = (folder: string) =>
    existsSync(folder) &&
    readdirSync(folder).some((name) => /^letter-.*\.json$/.test(name));
  return holds(direct) ? direct : cached;
}

/**
 * Checks every saved Letter under `outputsDir` for every Fixture. A Fixture
 * without a Letter is skipped and named. `failed` is true on any L3 failure,
 * any L7 flag, an unreadable Letter, or when no Letter was found at all.
 */
export async function checkAllLetters(options: {
  readonly fixturesDir?: string;
  readonly outputsDir?: string;
}): Promise<{ text: string; failed: boolean }> {
  const fixturesDir = options.fixturesDir ?? FIXTURES_DIR;
  const outputsDir = options.outputsDir ?? fixturesDir;
  const ids = readdirSync(fixturesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map((entry) => entry.name)
    .sort();
  const vocabulary = vocabularySchema.parse(await readJson(VOCABULARY_FILE));
  const reports: LetterReport[] = [];
  const skipped: string[] = [];
  const unreadable: string[] = [];
  for (const id of ids) {
    const folder = folderOf(outputsDir, id);
    const files = existsSync(folder)
      ? readdirSync(folder)
          .filter((name) => /^letter-.*\.json$/.test(name))
          .sort()
      : [];
    if (files.length === 0) {
      skipped.push(id);
      continue;
    }
    try {
      const fixture = join(fixturesDir, id);
      const [cvText, jobAd, meta, answerKey] = await Promise.all([
        readFile(join(fixture, "cv.txt"), "utf8").then(normaliseNewlines),
        readFile(join(fixture, "ad.txt"), "utf8").then(normaliseNewlines),
        readJson(join(fixture, "meta.json")) as Promise<{
          jobTitle: string;
          employer: string;
        }>,
        readJson(join(fixture, "answer-key.json")).then((json) =>
          answerKeySchema.parse(json),
        ) as Promise<AnswerKey>,
      ]);
      const gapsFile = join(folder, "gaps.json");
      const gaps = existsSync(gapsFile)
        ? evaluateGaps({
            answerKey,
            cvText,
            output: ((await readJson(gapsFile)) as { data?: unknown }).data,
            vocabulary,
          }).gaps
        : null;
      const analysed = await analyseInputs(
        { cvText, jobAd, jobTitle: meta.jobTitle, employer: meta.employer },
        vocabulary,
        { keywordFallback: false },
      );
      if (!analysed.ok) throw new Error("analysis");
      const missingLists = [
        analysed.value.result.missing.map(({ term }) => term),
        answerKey.keywords.missing,
      ];
      for (const file of files) {
        const saved = (await readJson(join(folder, file))) as {
          data: { text: string };
        };
        reports.push(
          checkSavedLetter({
            id,
            file,
            letter: saved.data.text,
            jobAd,
            cvText,
            jobTitle: meta.jobTitle,
            employer: meta.employer,
            missingLists,
            gaps,
            vocabulary,
          }),
        );
      }
    } catch {
      // One bad Fixture must not hide the others. Only the Fixture is named,
      // never a file's content.
      unreadable.push(id);
    }
  }
  const failed =
    reports.length === 0 ||
    unreadable.length > 0 ||
    reports.some(
      (report) =>
        report.copied.length >= COPIED_RUN_LIMIT || report.flags.length > 0,
    );
  return { text: formatLetterReports(reports, skipped, unreadable), failed };
}

function isEntryPoint(): boolean {
  const entry = process.argv[1];
  if (entry === undefined) return false;
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  try {
    const args = process.argv.slice(2);
    const flag = args.indexOf("--dir");
    const outputsDir = flag === -1 ? undefined : args[flag + 1];
    if (flag !== -1 && outputsDir === undefined) {
      throw new Error("--dir takes a folder");
    }
    const { text, failed } = await checkAllLetters({ outputsDir });
    process.stdout.write(text);
    if (failed) process.exitCode = 1;
  } catch (error) {
    // A file's content is never echoed: only the kind of failure.
    process.stderr.write(
      `qa-letter-checks failed (${error instanceof Error ? error.name : "unknown error"})\n`,
    );
    process.exitCode = 1;
  }
}
